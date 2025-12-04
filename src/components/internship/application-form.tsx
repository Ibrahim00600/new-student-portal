'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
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
import { z } from 'zod';
import { toast } from 'sonner';
import type { InternshipFormData } from '@/types/portals';

interface InternshipApplicationFormProps {
  onSubmit: (data: InternshipFormData) => void;
  isLoading?: boolean;
}

const INDUSTRY_SECTORS = [
  'Technology',
  'Finance',
  'Healthcare',
  'Education',
  'Manufacturing',
  'Retail',
  'Hospitality',
  'Construction',
  'Transportation',
  'Media & Entertainment',
  'Consulting',
  'Other',
];

const DURATION_OPTIONS = [3, 6, 9, 12];

// Form validation schema
const formSchema = z.object({
  companyName: z.string().min(2, 'Company name is required'),
  companyAddress: z.string().min(5, 'Company address is required'),
  companyState: z.string().min(2, 'Company state/location is required'),
  companyPhone: z.string().min(10, 'Valid phone number is required'),
  companyEmail: z.string().email('Valid email address is required'),
  industrySector: z.string().min(1, 'Industry sector is required'),
  position: z.string().min(2, 'Position/role is required'),
  startDate: z.date({ required_error: 'Start date is required' }),
  duration: z.number().min(1, 'Duration is required'),
});

export function InternshipApplicationForm({
  onSubmit,
  isLoading = false,
}: InternshipApplicationFormProps) {
  const [formData, setFormData] = useState({
    companyName: '',
    companyAddress: '',
    companyState: '',
    companyPhone: '',
    companyEmail: '',
    industrySector: '',
    position: '',
    startDate: '',
    duration: '',
  });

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    try {
      const validatedData = formSchema.parse({
        companyName: formData.companyName,
        companyAddress: formData.companyAddress,
        companyState: formData.companyState,
        companyPhone: formData.companyPhone,
        companyEmail: formData.companyEmail,
        industrySector: formData.industrySector,
        position: formData.position,
        startDate: formData.startDate ? new Date(formData.startDate) : undefined,
        duration: formData.duration ? parseInt(formData.duration) : undefined,
      });

      onSubmit(validatedData as InternshipFormData);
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
          <CardTitle>Internship Application Form</CardTitle>
          <CardDescription>
            Fill in your company and internship details to apply for an internship letter.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Company Information Section */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Company Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FloatLabelInput
                  label="Company Name"
                  value={formData.companyName}
                  onChange={(val) => handleChange('companyName', val)}
                  error={errors.companyName}
                  required
                />
                <FloatLabelInput
                  label="Company State/Location"
                  value={formData.companyState}
                  onChange={(val) => handleChange('companyState', val)}
                  error={errors.companyState}
                  required
                />
              </div>
              <div className="mt-4">
                <FloatTextarea
                  label="Company Address"
                  value={formData.companyAddress}
                  onChange={(val) => handleChange('companyAddress', val)}
                  error={errors.companyAddress}
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <FloatLabelInput
                  label="Company Phone"
                  value={formData.companyPhone}
                  onChange={(val) => handleChange('companyPhone', val)}
                  error={errors.companyPhone}
                  type="tel"
                  required
                />
                <FloatLabelInput
                  label="Company Email"
                  value={formData.companyEmail}
                  onChange={(val) => handleChange('companyEmail', val)}
                  error={errors.companyEmail}
                  type="email"
                  required
                />
              </div>
            </div>

            {/* Internship Details Section */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Internship Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="industrySector">
                    Industry Sector <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.industrySector}
                    onValueChange={(val) => handleChange('industrySector', val)}
                  >
                    <SelectTrigger id="industrySector">
                      <SelectValue placeholder="Select industry sector" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDUSTRY_SECTORS.map((sector) => (
                        <SelectItem key={sector} value={sector}>
                          {sector}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.industrySector && (
                    <p className="text-xs text-destructive">{errors.industrySector}</p>
                  )}
                </div>

                <FloatLabelInput
                  label="Position/Role"
                  value={formData.position}
                  onChange={(val) => handleChange('position', val)}
                  error={errors.position}
                  placeholder="e.g., Software Engineer Intern"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">
                    Start Date <span className="text-destructive">*</span>
                  </Label>
                  <input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleChange('startDate', e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.startDate && (
                    <p className="text-xs text-destructive">{errors.startDate}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration">
                    Duration (Months) <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.duration}
                    onValueChange={(val) => handleChange('duration', val)}
                  >
                    <SelectTrigger id="duration">
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      {DURATION_OPTIONS.map((months) => (
                        <SelectItem key={months} value={months.toString()}>
                          {months} {months === 1 ? 'Month' : 'Months'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.duration && <p className="text-xs text-destructive">{errors.duration}</p>}
                </div>
              </div>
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
                  'Submit Application'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
