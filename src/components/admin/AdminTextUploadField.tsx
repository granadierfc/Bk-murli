import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { Download, FileText, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";

const downloadTextFile = (filename: string, content: string) => {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const AdminTextUploadField = ({
  title,
  description,
  buttonLabel,
  fileName,
  statusText,
  accept = ".txt,text/plain",
  disabled = false,
  templateName,
  templateText,
  onFileRead,
}: {
  title: string;
  description: string;
  buttonLabel: string;
  fileName?: string;
  statusText: string;
  accept?: string;
  disabled?: boolean;
  templateName?: string;
  templateText?: string;
  onFileRead: (file: File) => Promise<void> | void;
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file || disabled) return;
    await onFileRead(file);
  };

  const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    await handleFile(file);
    event.target.value = "";
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    await handleFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="space-y-4">
      <div
        className={`rounded-[24px] border border-dashed px-5 py-6 transition-colors ${
          disabled
            ? "border-border/60 bg-muted/30 opacity-70"
            : isDragging
              ? "border-primary/70 bg-primary/5"
              : "border-border/80 bg-background/80"
        }`}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <p className="text-sm font-ui font-medium text-foreground">{title}</p>
            </div>
            <p className="max-w-2xl text-xs font-reading leading-5 text-muted-foreground whitespace-pre-line">{description}</p>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-ui text-muted-foreground">
              <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1">{statusText}</span>
              {fileName && <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1">{fileName}</span>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => inputRef.current?.click()} disabled={disabled} className="font-ui">
              <Upload className="mr-1.5 h-4 w-4" />
              {buttonLabel}
            </Button>
            {templateName && templateText && (
              <Button variant="ghost" onClick={() => downloadTextFile(templateName, templateText)} className="font-ui">
                <Download className="mr-1.5 h-4 w-4" />
                Download Template
              </Button>
            )}
          </div>
        </div>
        <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleInputChange} />
      </div>
    </div>
  );
};

export default AdminTextUploadField;
