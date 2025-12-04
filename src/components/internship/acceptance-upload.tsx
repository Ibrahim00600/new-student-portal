'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, X, Loader2, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { z } from 'zod';
import { toast } from 'sonner';
import type { AcceptanceUploadData } from '@/types/portals';

interface AcceptanceUploadFormProps {
  onSubmit: (data: AcceptanceUploadData) => void;
  isLoading?: boolean;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
];

// Form validation schema
const formSchema = z.object({
  supervisorName: z.string().min(2, 'Supervisor name is required'),
  supervisorPhone: z.string().min(10, 'Valid phone number is required'),
  supervisorEmail: z.string().email('Valid email address is required'),
  acceptanceDocument: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, 'File size must be less than 5MB')
    .refine(
      (file) => ACCEPTED_FILE_TYPES.includes(file.type),
      'Only PDF, JPG, and PNG files are accepted'
    ),
});

export function AcceptanceUploadForm({ onSubmit, isLoading = false }: AcceptanceUploadFormProps) {
  const [formData, setFormData] = useState({
    supervisorName: '',
    supervisorPhone: '',
    supervisorEmail: '',
  });

  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleFileChange = (selectedFile: File | null) => {
    if (!selectedFile) {
      setFile(null);
      return;
    }

    // Validate file
    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error('File Too Large', {
        description: 'Please select a file smaller than 5MB.',
      });
      return;
    }

    if (!ACCEPTED_FILE_TYPES.includes(selectedFile.type)) {
      toast.error('Invalid File Type', {
        description: 'Only PDF, JPG, and PNG files are accepted.',
      });
      return;
    }

    setFile(selectedFile);
    if (errors.acceptanceDocument) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.acceptanceDocument;
        return newErrors;
      });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileChange(droppedFile);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    try {
      const validatedData = formSchema.parse({
        supervisorName: formData.supervisorName,
        supervisorPhone: formData.supervisorPhone,
        supervisorEmail: formData.supervisorEmail,
        acceptanceDocument: file,
      });

      onSubmit(validatedData as AcceptanceUploadData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(fieldErrors);
        toast.error('Validation Error', {
          description: 'Please fill in all required fields correctly.',
        });
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Upload Acceptance Document</CardTitle>
          <CardDescription>
            Provide your supervisor details and upload the company acceptance document to complete
            your internship registration.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Supervisor Information */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Supervisor Information</h3>
              <div className="space-y-4">
                <FloatLabelInput
                  label="Supervisor Name"
                  value={formData.supervisorName}
                  onChange={(val) => handleChange('supervisorName', val)}
                  error={errors.supervisorName}
                  placeholder="Full name of your assigned supervisor"
                  required
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FloatLabelInput
                    label="Supervisor Phone"
                    value={formData.supervisorPhone}
                    onChange={(val) => handleChange('supervisorPhone', val)}
                    error={errors.supervisorPhone}
                    type="tel"
                    placeholder="+234 XXX XXX XXXX"
                    required
                  />
                  <FloatLabelInput
                    label="Supervisor Email"
                    value={formData.supervisorEmail}
                    onChange={(val) => handleChange('supervisorEmail', val)}
                    error={errors.supervisorEmail}
                    type="email"
                    placeholder="supervisor@company.com"
                    required
                  />
                </div>
              </div>
            </div>

            {/* File Upload */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Acceptance Document</h3>

              {/* Drag & Drop Area */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  'border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200',
                  isDragging
                    ? 'border-primary bg-primary/5'
                    : errors.acceptanceDocument
                    ? 'border-destructive bg-destructive/5'
                    : 'border-muted-foreground/25 hover:border-primary/50',
                  file && 'border-success-500 bg-success-500/5'
                )}
              >
                {file ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center">
                      <div className="h-16 w-16 rounded-full bg-success-500/10 flex items-center justify-center">
                        <CheckCircle2 className="h-8 w-8 text-success-500" />
                      </div>
                    </div>
                    <div>
                      <p className="font-medium text-success-700 dark:text-success-400">
                        File Selected
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">{file.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setFile(null)}
                      className="gap-2"
                    >
                      <X className="h-4 w-4" />
                      Remove File
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center">
                      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <Upload className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                    <div>
                      <p className="font-medium">
                        Drop your acceptance document here, or{' '}
                        <label className="text-primary cursor-pointer hover:underline">
                          browse
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                          />
                        </label>
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Accepted formats: PDF, JPG, PNG (Max 5MB)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {errors.acceptanceDocument && (
                <p className="text-sm text-destructive mt-2">{errors.acceptanceDocument}</p>
              )}

              <Alert className="mt-4">
                <FileText className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  Please ensure the acceptance document includes the company letterhead, your name,
                  internship details, and is signed by an authorized representative.
                </AlertDescription>
              </Alert>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isLoading} className="min-w-40">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload & Submit
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
