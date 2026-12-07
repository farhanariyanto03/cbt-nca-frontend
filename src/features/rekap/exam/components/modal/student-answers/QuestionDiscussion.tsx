import { Lightbulb } from "lucide-react";
import { DISCUSSION_BOX_STYLES } from "./studentAnswersStyles";

interface QuestionDiscussionProps {
  discussion: string | null;
}

export function QuestionDiscussion({ discussion }: QuestionDiscussionProps) {
  if (!discussion) return null;

  return (
    <div className={DISCUSSION_BOX_STYLES.container}>
      <div className={DISCUSSION_BOX_STYLES.header}>
        <Lightbulb className="h-4 w-4" />
        <span>Pembahasan</span>
      </div>
      <div
        className={DISCUSSION_BOX_STYLES.prose}
        dangerouslySetInnerHTML={{ __html: discussion }}
      />
    </div>
  );
}
