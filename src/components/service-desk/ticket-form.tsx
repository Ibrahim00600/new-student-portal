'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Loader2, Paperclip } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { z } from 'zod';
import { toast } from 'sonner';
import type { TicketFormData } from '@/types/portals';

interface ServiceDeskFormProps {
  ticketTypes: Array<{ type: string; categories: string[] }>;
  onSubmit: (data: TicketFormData) => void;
  isLoading?: boolean;
}

const PRIORITY_OPTIONS = [
  { value: 'Low', label: 'Low', color: 'bg-blue-500' },
  { value: 'Medium', label: 'Medium', color: 'bg-warning-500' },
  { value: 'High', label: 'High', color: 'bg-orange-500' },
  { value: 'Urgent', label: 'Urgent', color: 'bg-destructive' },
];

const CONTACT_PREFERENCES = [
  { value: 'Email', label: 'Email' },
  { value: 'Phone', label: 'Phone' },
  { value: 'Portal', label: 'Portal Notification' },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES = 3;

// Form validation schema
const formSchema = z.object({
  complaintType: z.string().min(1, 'Complaint type is required'),
  category: z.string().min(1, 'Category is required'),
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  contactPreference: z.enum(['Email', 'Phone', 'Portal']),
});

export function ServiceDeskForm({ ticketTypes, onSubmit, isLoading = false }: ServiceDeskFormProps) {
  const [formData, setFormData] = useState({
    complaintType: '',
    category: '',
    title: '',
    description: '',
    priority: 'Medium' as const,
    contactPreference: 'Portal' as const,
  });

  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Get categories for selected type
  const selectedType = ticketTypes.find((t) => t.type === formData.complaintType);
  const availableCategories = selectedType?.categories || [];

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      // Reset category if type changes
      if (field === 'complaintType') {
        updated.category = '';
      }
      return updated;
    });

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);

    // Validate file count
    if (files.length + selectedFiles.length > MAX_FILES) {
      toast.error('Too Many Files', {
        description: `You can only upload up to ${MAX_FILES} files.`,
      });
      return;
    }

    // Validate file sizes
    const invalidFiles = selectedFiles.filter((file) => file.size > MAX_FILE_SIZE);
    if (invalidFiles.length > 0) {
      toast.error('File Too Large', {
        description: `Some files exceed the ${MAX_FILE_SIZE / 1024 / 1024}MB limit.`,
      });
      return;
    }

    setFiles((prev) => [...prev, ...selectedFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    try {
      const validatedData = formSchema.parse(formData);

      onSubmit({
        ...validatedData,
        attachments: files.length > 0 ? files : undefined,
      });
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
          <CardTitle>Submit a Ticket</CardTitle>
          <CardDescription>
            Fill out the form below to submit a support ticket. Our team will review and respond as
            soon as possible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Complaint Type & Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="complaintType">
                  Complaint Type <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.complaintType}
                  onValueChange={(val) => handleChange('complaintType', val)}
                >
                  <SelectTrigger id="complaintType">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ticketTypes.map((type) => (
                      <SelectItem key={type.type} value={type.type}>
                        {type.type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.complaintType && (
                  <p className="text-xs text-destructive">{errors.complaintType}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">
                  Category <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(val) => handleChange('category', val)}
                  disabled={!formData.complaintType}
                >
                  <SelectTrigger id="category">
                    <SelectValue
                      placeholder={
                        formData.complaintType ? 'Select category' : 'Select type first'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
              </div>
            </div>

            {/* Title */}
            <FloatLabelInput
              label="Ticket Title"
              value={formData.title}
              onChange={(val) => handleChange('title', val)}
              error={errors.title}
              placeholder="Brief summary of your issue"
              required
            />

            {/* Description */}
            <FloatTextarea
              label="Description"
              value={formData.description}
              onChange={(val) => handleChange('description', val)}
              error={errors.description}
              placeholder="Provide detailed information about your issue"
              rows={6}
              maxLength={1000}
              showCount
              required
            />

            {/* Priority */}
            <div className="space-y-2">
              <Label htmlFor="priority">
                Priority <span className="text-destructive">*</span>
              </Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {PRIORITY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleChange('priority', option.value)}
                    className={cn(
                      'p-3 rounded-lg border-2 transition-all duration-200 text-sm font-medium',
                      formData.priority === option.value
                        ? 'border-primary bg-primary/10'
                        : 'border-muted hover:border-primary/50'
                    )}
                  >
                    <div className="flex items-center gap-2 justify-center">
                      <div className={cn('h-2 w-2 rounded-full', option.color)} />
                      {option.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Contact Preference */}
            <div className="space-y-2">
              <Label htmlFor="contactPreference">
                Preferred Contact Method <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.contactPreference}
                onValueChange={(val) =>
                  handleChange('contactPreference', val as 'Email' | 'Phone' | 'Portal')
                }
              >
                <SelectTrigger id="contactPreference">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTACT_PREFERENCES.map((pref) => (
                    <SelectItem key={pref.value} value={pref.value}>
                      {pref.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* File Attachments */}
            <div className="space-y-3">
              <Label>
                Attachments <span className="text-muted-foreground text-xs">(Optional)</span>
              </Label>

              {/* File Input */}
              {files.length < MAX_FILES && (
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 hover:border-primary/50 transition-colors">
                  <label className="flex items-center justify-center gap-2 cursor-pointer">
                    <Paperclip className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Click to attach files (Max {MAX_FILES} files, 5MB each)
                    </span>
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      accept="image/*,.pdf,.doc,.docx"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              )}

              {/* File List */}
              {files.length > 0 && (
                <div className="space-y-2">
                  {files.map((file, index) => (
                    <motion.div
                      key={`${file.name}-${index}`}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Paperclip className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(file.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isLoading} className="min-w-32">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Ticket'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
