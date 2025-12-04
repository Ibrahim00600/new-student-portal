'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { FileDropzone } from './file-dropzone';
import { useUploadPayment } from '@/hooks/use-payment';
import { Upload, Loader2, CheckCircle2 } from 'lucide-react';
import type { PaymentPurpose, PaymentMethod } from '@/types/payment';

// Validation schema
const uploadPaymentSchema = z.object({
  amount: z.string().min(1, 'Amount is required').refine(
    (val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num > 0;
    },
    { message: 'Amount must be a positive number' }
  ),
  paymentFor: z.string().min(1, 'Payment purpose is required'),
  semester: z.string().min(1, 'Semester is required'),
  session: z.string().min(1, 'Session is required'),
  paymentDate: z.string().min(1, 'Payment date is required'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  referenceNumber: z.string().min(1, 'Reference number is required'),
  description: z.string().optional(),
  proofFile: z.instanceof(File, { message: 'Payment proof is required' }),
});

type UploadPaymentFormData = z.infer<typeof uploadPaymentSchema>;

interface UploadPaymentFormProps {
  onSuccess?: () => void;
}

const paymentPurposes: PaymentPurpose[] = [
  'Tuition',
  'Accommodation',
  'ID Card',
  'Late Registration',
  'Library Fee',
  'Exam Fee',
  'Transcript Fee',
  'Other',
];

const paymentMethods: PaymentMethod[] = ['Bank Transfer', 'Cash', 'Card', 'Online'];

/**
 * UploadPaymentForm Component
 *
 * Form for uploading payment proof with:
 * - Amount input with currency formatting
 * - Payment purpose dropdown
 * - Semester and session selectors
 * - Payment date picker
 * - Bank/Payment method selector
 * - Reference number input
 * - Payment proof file upload (drag & drop)
 * - Optional description
 * - Form validation with Zod
 * - Loading and success states
 */
export function UploadPaymentForm({ onSuccess }: UploadPaymentFormProps) {
  const [formData, setFormData] = React.useState({
    amount: '',
    paymentFor: '',
    semester: '',
    session: '',
    paymentDate: '',
    paymentMethod: '',
    referenceNumber: '',
    description: '',
  });

  const [proofFile, setProofFile] = React.useState<File | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = React.useState(false);

  const { mutate: uploadPayment, isPending } = useUploadPayment();

  // Handle input change
  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Format amount with commas
  const handleAmountChange = (value: string) => {
    // Remove non-numeric characters except decimal point
    const cleaned = value.replace(/[^0-9.]/g, '');
    handleChange('amount', cleaned);
  };

  // Validate and submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      // Validate with Zod
      const validated = uploadPaymentSchema.parse({
        ...formData,
        proofFile,
      });

      // Submit
      uploadPayment(
        {
          amount: parseFloat(validated.amount),
          paymentFor: validated.paymentFor as PaymentPurpose,
          semester: validated.semester,
          session: validated.session,
          paymentDate: validated.paymentDate,
          paymentMethod: validated.paymentMethod as PaymentMethod,
          referenceNumber: validated.referenceNumber,
          description: validated.description,
          proofFile: validated.proofFile,
        },
        {
          onSuccess: () => {
            setShowSuccess(true);
            // Reset form
            setFormData({
              amount: '',
              paymentFor: '',
              semester: '',
              session: '',
              paymentDate: '',
              paymentMethod: '',
              referenceNumber: '',
              description: '',
            });
            setProofFile(null);

            // Hide success message after 3 seconds
            setTimeout(() => {
              setShowSuccess(false);
              onSuccess?.();
            }, 3000);
          },
        }
      );
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(newErrors);
      }
    }
  };

  // Success state
  if (showSuccess) {
    return (
      <Card className="border-green-500 bg-green-50 dark:bg-green-950">
        <CardContent className="py-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="text-center"
          >
            <div className="flex justify-center mb-4">
              <div className="p-4 rounded-full bg-green-100 dark:bg-green-900">
                <CheckCircle2 className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-green-900 dark:text-green-100 mb-2">
              Payment Proof Uploaded!
            </h3>
            <p className="text-green-700 dark:text-green-300 mb-4">
              Your payment proof has been submitted successfully and is awaiting verification from
              the admin.
            </p>
            <p className="text-sm text-green-600 dark:text-green-400">
              You will be notified once your payment is verified.
            </p>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Payment Proof</CardTitle>
        <CardDescription>
          Submit evidence of your payment for verification. Ensure all information matches your
          payment receipt.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount and Payment For */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FloatLabelInput
              label="Amount Paid"
              value={formData.amount}
              onChange={handleAmountChange}
              type="text"
              required
              error={errors.amount}
              prefixIcon={<span className="text-sm">₦</span>}
              placeholder="0.00"
            />

            <div className="space-y-2">
              <Label htmlFor="paymentFor">
                Payment For <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.paymentFor}
                onValueChange={(value) => handleChange('paymentFor', value)}
                disabled={isPending}
              >
                <SelectTrigger id="paymentFor" className={errors.paymentFor ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select purpose" />
                </SelectTrigger>
                <SelectContent>
                  {paymentPurposes.map((purpose) => (
                    <SelectItem key={purpose} value={purpose}>
                      {purpose}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.paymentFor && (
                <p className="text-xs text-destructive">{errors.paymentFor}</p>
              )}
            </div>
          </div>

          {/* Semester and Session */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="semester">
                Semester <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.semester}
                onValueChange={(value) => handleChange('semester', value)}
                disabled={isPending}
              >
                <SelectTrigger id="semester" className={errors.semester ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Semester 1</SelectItem>
                  <SelectItem value="2">Semester 2</SelectItem>
                </SelectContent>
              </Select>
              {errors.semester && (
                <p className="text-xs text-destructive">{errors.semester}</p>
              )}
            </div>

            <FloatLabelInput
              label="Academic Session"
              value={formData.session}
              onChange={(value) => handleChange('session', value)}
              type="text"
              required
              error={errors.session}
              placeholder="e.g., 2023/2024"
            />
          </div>

          {/* Payment Date and Method */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FloatLabelInput
              label="Payment Date"
              value={formData.paymentDate}
              onChange={(value) => handleChange('paymentDate', value)}
              type="date"
              required
              error={errors.paymentDate}
            />

            <div className="space-y-2">
              <Label htmlFor="paymentMethod">
                Payment Method <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(value) => handleChange('paymentMethod', value)}
                disabled={isPending}
              >
                <SelectTrigger id="paymentMethod" className={errors.paymentMethod ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method} value={method}>
                      {method}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.paymentMethod && (
                <p className="text-xs text-destructive">{errors.paymentMethod}</p>
              )}
            </div>
          </div>

          {/* Reference Number */}
          <FloatLabelInput
            label="Reference Number / Transaction ID"
            value={formData.referenceNumber}
            onChange={(value) => handleChange('referenceNumber', value)}
            type="text"
            required
            error={errors.referenceNumber}
            placeholder="e.g., TXN123456789"
          />

          {/* File Upload */}
          <div className="space-y-2">
            <Label>
              Payment Proof <span className="text-destructive">*</span>
            </Label>
            <FileDropzone
              value={proofFile}
              onChange={setProofFile}
              accept=".pdf,.jpg,.jpeg,.png"
              maxSize={5 * 1024 * 1024}
              error={errors.proofFile}
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">
              Upload a clear image or PDF of your payment receipt (max 5MB)
            </p>
          </div>

          {/* Optional Description */}
          <FloatTextarea
            label="Additional Notes (Optional)"
            value={formData.description}
            onChange={(value) => handleChange('description', value)}
            rows={3}
            maxLength={500}
            showCount
            disabled={isPending}
            placeholder="Any additional information about this payment..."
          />

          {/* Submit Button */}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="submit" disabled={isPending} size="lg" className="min-w-[200px]">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Submit Payment Proof
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
