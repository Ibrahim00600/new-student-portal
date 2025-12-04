'use client';

import React from 'react';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { EligiblePaymentsTable } from './eligible-payments-table';
import { useEligiblePayments, useFormatCurrency } from '@/hooks/use-payment';
import { Info, RefreshCw, Loader2 } from 'lucide-react';
import type { EligiblePayment } from '@/types/payment';

// Validation schema
const rolloverFormSchema = z.object({
  paymentId: z.string().min(1, 'Please select a payment'),
  targetSemester: z.string().min(1, 'Target semester is required'),
  targetSession: z.string().min(1, 'Target session is required'),
  reason: z
    .string()
    .min(20, 'Reason must be at least 20 characters')
    .max(500, 'Reason must not exceed 500 characters'),
});

type RolloverFormData = z.infer<typeof rolloverFormSchema>;

interface RolloverFormProps {
  onSubmit: (data: RolloverFormData) => void;
  isSubmitting?: boolean;
}

/**
 * RolloverForm Component
 *
 * Form for requesting payment rollover with:
 * - Select payment from eligible list
 * - Original semester display (read-only)
 * - Target semester selector
 * - Target session input
 * - Reason textarea (required, 20-500 chars)
 * - Form validation
 * - Confirmation before submit
 */
export function RolloverForm({ onSubmit, isSubmitting }: RolloverFormProps) {
  const { formatCurrency } = useFormatCurrency();

  // Fetch eligible payments
  const { data: eligiblePayments, isLoading } = useEligiblePayments();

  // Form state
  const [selectedPayment, setSelectedPayment] = React.useState<EligiblePayment | null>(null);
  const [formData, setFormData] = React.useState({
    targetSemester: '',
    targetSession: '',
    reason: '',
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  // Handle payment selection
  const handleSelectPayment = (payment: EligiblePayment) => {
    setSelectedPayment(payment);
    // Clear payment error
    if (errors.paymentId) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.paymentId;
        return newErrors;
      });
    }
  };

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

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      // Validate with Zod
      const validated = rolloverFormSchema.parse({
        paymentId: selectedPayment?.id,
        targetSemester: formData.targetSemester,
        targetSession: formData.targetSession,
        reason: formData.reason,
      });

      // Submit
      onSubmit(validated);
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Instructions */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription className="text-sm">
          Select a payment from your eligible payments list below, then specify the target
          semester and provide a reason for the rollover request. The admin will review your
          request.
        </AlertDescription>
      </Alert>

      {/* Select Payment Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Step 1: Select Payment</CardTitle>
          <CardDescription>
            Choose the payment you want to roll over to another semester
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EligiblePaymentsTable
            payments={eligiblePayments || []}
            isLoading={isLoading}
            onSelectPayment={handleSelectPayment}
            selectedPaymentId={selectedPayment?.id}
          />
          {errors.paymentId && (
            <p className="text-sm text-destructive mt-2">{errors.paymentId}</p>
          )}
        </CardContent>
      </Card>

      {/* Rollover Details */}
      {selectedPayment && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Step 2: Rollover Details</CardTitle>
              <CardDescription>
                Specify where you want to roll over this payment
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Selected Payment Summary */}
              <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                <h4 className="font-semibold text-sm">Selected Payment</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Amount</p>
                    <p className="font-semibold text-green-600">
                      {formatCurrency(selectedPayment.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Purpose</p>
                    <p className="font-semibold">{selectedPayment.purpose}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Original Semester</p>
                    <p className="font-semibold">
                      {selectedPayment.session} - Semester {selectedPayment.semester}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Reference</p>
                    <p className="font-mono text-xs">{selectedPayment.referenceNumber}</p>
                  </div>
                </div>
              </div>

              {/* Target Semester and Session */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="targetSemester">
                    Target Semester <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.targetSemester}
                    onValueChange={(value) => handleChange('targetSemester', value)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      id="targetSemester"
                      className={errors.targetSemester ? 'border-destructive' : ''}
                    >
                      <SelectValue placeholder="Select target semester" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Semester 1</SelectItem>
                      <SelectItem value="2">Semester 2</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.targetSemester && (
                    <p className="text-xs text-destructive">{errors.targetSemester}</p>
                  )}
                </div>

                <FloatLabelInput
                  label="Target Session"
                  value={formData.targetSession}
                  onChange={(value) => handleChange('targetSession', value)}
                  type="text"
                  required
                  error={errors.targetSession}
                  placeholder="e.g., 2024/2025"
                  disabled={isSubmitting}
                />
              </div>

              {/* Reason */}
              <FloatTextarea
                label="Reason for Rollover Request"
                value={formData.reason}
                onChange={(value) => handleChange('reason', value)}
                required
                error={errors.reason}
                placeholder="Explain why you need to roll over this payment to another semester..."
                rows={4}
                maxLength={500}
                showCount
                disabled={isSubmitting}
              />
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Submit Button */}
      {selectedPayment && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="flex justify-end gap-3"
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSelectedPayment(null);
              setFormData({
                targetSemester: '',
                targetSession: '',
                reason: '',
              });
              setErrors({});
            }}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} size="lg" className="min-w-[200px]">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Submit Rollover Request
              </>
            )}
          </Button>
        </motion.div>
      )}
    </form>
  );
}
