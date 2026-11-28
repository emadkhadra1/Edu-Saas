import { Router } from "express";
import { getAiCredits } from "../data/demo";

const router = Router();

router.get("/ai/credits", (req, res) => {
  const { userId } = req.query as Record<string, string>;
  res.json(getAiCredits(userId || "t1"));
});

router.post("/ai/generate-exam", (req, res) => {
  const { subject, topic, questionsCount, type, difficulty, language } = req.body;
  const count = Math.min(questionsCount || 5, 10);
  const isArabic = language === "ar";

  const questions = Array.from({ length: count }, (_, i) => {
    if (type === "essay") {
      return {
        question: isArabic
          ? `اشرح المفهوم الأساسي في ${topic} - السؤال ${i + 1}`
          : `Explain the core concept of ${topic} - Question ${i + 1}`,
        type: "essay",
        options: [],
        correctAnswer: isArabic ? "إجابة نموذجية متاحة" : "Model answer available",
        marks: 10,
        explanation: isArabic
          ? `هذا السؤال يقيس فهم ${topic}`
          : `This question assesses understanding of ${topic}`,
      };
    }
    return {
      question: isArabic
        ? `سؤال ${i + 1}: في موضوع ${topic}، ما هو الخيار الصحيح؟`
        : `Question ${i + 1}: Regarding ${topic}, which of the following is correct?`,
      type: "mcq",
      options: isArabic
        ? ["الخيار أ", "الخيار ب", "الخيار ج", "الخيار د"]
        : ["Option A", "Option B", "Option C", "Option D"],
      correctAnswer: isArabic ? "الخيار أ" : "Option A",
      marks: 5,
      explanation: isArabic
        ? `الإجابة الصحيحة لأن هذا هو المفهوم الأساسي لـ ${topic}`
        : `Correct because this is the core concept of ${topic}`,
    };
  });

  res.json({
    title: isArabic
      ? `اختبار في ${subject} - ${topic}`
      : `${subject} Exam - ${topic}`,
    questions,
    creditsUsed: count * 2,
  });
});

export default router;
