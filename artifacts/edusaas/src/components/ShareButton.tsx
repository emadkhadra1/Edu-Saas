import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ShareButtonProps {
  title?: string;
  text?: string;
  url?: string;
}

export function ShareButton({ title, text, url }: ShareButtonProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const shareUrl = url ?? window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch {
        // المستخدم لغى المشاركة أو غير مدعومة — نكمل بالنسخ
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: "تم نسخ الرابط",
        description: "اتنسخ الرابط، تقدر تبعته لأي حد على واتساب أو فيسبوك.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "تعذّر نسخ الرابط",
        description: "جرّب تنسخ الرابط يدويًا من شريط العنوان.",
        variant: "destructive",
      });
    }
  }

  return (
    <Button variant="outline" className="gap-2" onClick={handleShare}>
      {copied ? (
        <Check className="h-4 w-4 text-emerald-600" />
      ) : (
        <Share2 className="h-4 w-4" />
      )}
      شارك الصفحة
    </Button>
  );
}
