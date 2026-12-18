import { Card, CardContent } from "@/components/ui/card";
import { strings } from "@/lib/strings";

type Props = { text: string };

// การ์ดแสดงคำถาม 1 ข้อ — กระชับพอดีจอทั้งมือถือและ laptop 712px โดยไม่ต้อง scroll
export function QuestionCard({ text }: Props) {
  return (
    <Card className="w-full [--card-spacing:--spacing(5)]">
      <CardContent className="space-y-2 text-center">
        <p className="text-muted-foreground text-xs font-medium">{strings.test.prompt}</p>
        <p className="font-heading text-xl leading-snug font-bold text-balance sm:text-2xl">
          {text}
        </p>
      </CardContent>
    </Card>
  );
}
