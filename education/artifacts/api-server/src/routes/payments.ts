import { Router } from "express";
import {
  groups,
  students,
  teachers,
  centers,
  enrollments,
  studentPayments,
  payoutLedger,
  getTeacherEarnings,
  getCenterEarnings,
  monthLabelAr,
  COMMISSION_RATE,
  type StudentPaymentRecord,
} from "../data/demo";

const router = Router();

const METHODS = ["card", "vodafone_cash", "fawry", "meeza"] as const;
type Method = (typeof METHODS)[number];

function genReference(method: Method): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  switch (method) {
    case "fawry":
      return `FWRY-${n}`;
    case "vodafone_cash":
      return `VC-${n}`;
    case "meeza":
      return `MEZ-${n}`;
    default:
      return `TXN-${n}`;
  }
}

function beneficiaryOf(teacherId: string) {
  const teacher = teachers.find((t) => t.id === teacherId);
  const center = teacher?.centerId
    ? centers.find((c) => c.id === teacher.centerId) ?? null
    : null;
  return { teacher, center };
}

// Process a (simulated) course payment: enroll the student, record the
// payment, and add an entry to the platform's payout ledger. No real money
// moves — this is ready to be wired to a real gateway later.
router.post("/payments/checkout", (req, res) => {
  const { studentId, groupId, method } = req.body as {
    studentId?: string;
    groupId?: string;
    method?: Method;
  };

  if (!studentId || !groupId || !method || !METHODS.includes(method)) {
    res
      .status(400)
      .json({ error: "studentId, groupId and a valid method are required" });
    return;
  }

  const group = groups.find((g) => g.id === groupId);
  const student = students.find((s) => s.id === studentId);
  if (!group || !student) {
    res.status(404).json({ error: "Student or group not found" });
    return;
  }
  const { teacher, center } = beneficiaryOf(group.teacherId);
  if (!teacher) {
    res.status(404).json({ error: "Teacher not found" });
    return;
  }

  const today = new Date().toISOString().split("T")[0];

  // Idempotency guard: if the student is already actively enrolled and has a
  // paid payment for this group, return the existing receipt instead of
  // charging again / over-crediting the payout ledger. This protects against
  // double submits and (later) gateway retries/duplicate webhooks.
  const existingEnrollment = enrollments.find(
    (e) =>
      e.studentId === studentId &&
      e.groupId === groupId &&
      e.status === "active",
  );
  if (existingEnrollment) {
    const existingPayment = [...studentPayments]
      .reverse()
      .find(
        (p) =>
          p.studentId === studentId &&
          p.groupId === groupId &&
          p.status === "paid",
      );
    if (existingPayment) {
      const commission = Math.round(existingPayment.amount * COMMISSION_RATE);
      res.status(200).json({
        ...existingPayment,
        method: existingPayment.method ?? method,
        commission,
        netAmount: existingPayment.amount - commission,
        beneficiaryType: center ? "center" : "teacher",
        beneficiaryId: center ? center.id : teacher.id,
        beneficiaryName: center ? center.nameAr : teacher.nameAr,
        teacherId: teacher.id,
        centerId: center?.id ?? null,
        enrollmentId: existingEnrollment.id,
      });
      return;
    }
  }

  // Enroll the student if they are not already enrolled.
  let enrollment = existingEnrollment;
  if (!enrollment) {
    enrollment = {
      id: `en${Date.now()}`,
      studentId,
      studentName: student.name,
      groupId,
      groupName: group.nameAr,
      teacherId: group.teacherId,
      teacherName: group.teacherName,
      subject: group.subject,
      status: "active",
      enrolledAt: today,
    };
    enrollments.push(enrollment);
    group.studentsCount += 1;
  }

  const amount = group.price;
  const commission = Math.round(amount * COMMISSION_RATE);
  const netAmount = amount - commission;
  const reference = genReference(method);

  const payment: StudentPaymentRecord = {
    id: `pay_${Date.now()}`,
    studentId,
    studentName: student.name,
    groupId,
    groupName: group.nameAr,
    amount,
    currency: group.currency ?? "EGP",
    status: "paid",
    paidAt: today,
    month: monthLabelAr(today),
    method,
    reference,
  };
  studentPayments.push(payment);

  payoutLedger.push({
    id: `po_${payment.id}`,
    paymentId: payment.id,
    teacherId: teacher.id,
    teacherName: teacher.nameAr,
    centerId: center?.id ?? null,
    centerName: center?.nameAr ?? null,
    studentName: student.name,
    groupName: group.nameAr,
    grossAmount: amount,
    commission,
    netAmount,
    currency: payment.currency,
    status: "pending",
    createdAt: today,
  });

  teacher.monthlyEarnings += netAmount;

  const beneficiaryType = center ? "center" : "teacher";
  res.status(201).json({
    ...payment,
    commission,
    netAmount,
    beneficiaryType,
    beneficiaryId: center ? center.id : teacher.id,
    beneficiaryName: center ? center.nameAr : teacher.nameAr,
    teacherId: teacher.id,
    centerId: center?.id ?? null,
    enrollmentId: enrollment.id,
  });
});

router.get("/payments/:id", (req, res) => {
  const payment = studentPayments.find((p) => p.id === req.params.id);
  if (!payment) {
    res.status(404).json({ error: "Payment not found" });
    return;
  }
  const group = groups.find((g) => g.id === payment.groupId);
  const { teacher, center } = group
    ? beneficiaryOf(group.teacherId)
    : { teacher: undefined, center: null };
  const commission = Math.round(payment.amount * COMMISSION_RATE);
  res.json({
    ...payment,
    method: payment.method ?? "card",
    commission,
    netAmount: payment.amount - commission,
    beneficiaryType: center ? "center" : "teacher",
    beneficiaryId: center ? center.id : teacher?.id ?? "",
    beneficiaryName: center ? center.nameAr : teacher?.nameAr ?? "",
    teacherId: teacher?.id ?? "",
    centerId: center?.id ?? null,
  });
});

router.get("/students/:id/payments", (req, res) => {
  const result = studentPayments
    .filter((p) => p.studentId === req.params.id)
    .sort((a, b) => ((a.paidAt ?? "") < (b.paidAt ?? "") ? 1 : -1));
  res.json(result);
});

router.get("/teachers/:id/earnings", (req, res) => {
  const data = getTeacherEarnings(req.params.id);
  if (!data) {
    res.status(404).json({ error: "Teacher not found" });
    return;
  }
  res.json(data);
});

router.get("/centers/:id/earnings", (req, res) => {
  const data = getCenterEarnings(req.params.id);
  if (!data) {
    res.status(404).json({ error: "Center not found" });
    return;
  }
  res.json(data);
});

export default router;
