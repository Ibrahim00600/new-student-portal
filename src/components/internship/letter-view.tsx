'use client';

import { motion } from 'framer-motion';
import { Download, Printer, FileText } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import type { InternshipLetter } from '@/types/portals';

interface InternshipLetterViewProps {
  isOpen: boolean;
  onClose: () => void;
  letter: InternshipLetter | null;
}

export function InternshipLetterView({ isOpen, onClose, letter }: InternshipLetterViewProps) {
  if (!letter) return null;

  const handleDownload = () => {
    // Create a printable version
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Internship Letter - ${letter.referenceNumber}</title>
          <style>
            body {
              font-family: 'Times New Roman', Times, serif;
              line-height: 1.6;
              max-width: 800px;
              margin: 40px auto;
              padding: 20px;
              color: #000;
            }
            .letterhead {
              text-align: center;
              margin-bottom: 40px;
              border-bottom: 3px solid #000;
              padding-bottom: 20px;
            }
            .letterhead h1 {
              font-size: 24px;
              margin: 0;
              color: #000;
            }
            .letterhead p {
              margin: 5px 0;
              font-size: 14px;
            }
            .reference {
              margin: 30px 0;
              font-size: 14px;
            }
            .date {
              margin-bottom: 30px;
              font-size: 14px;
            }
            .recipient {
              margin-bottom: 30px;
              font-size: 14px;
            }
            .subject {
              margin: 20px 0;
              font-weight: bold;
              text-decoration: underline;
              font-size: 14px;
            }
            .salutation {
              margin: 20px 0;
              font-size: 14px;
            }
            .content {
              text-align: justify;
              margin: 20px 0;
              font-size: 14px;
            }
            .content p {
              margin: 15px 0;
            }
            .student-details {
              margin: 20px 0;
              padding-left: 40px;
              font-size: 14px;
            }
            .closing {
              margin-top: 40px;
              font-size: 14px;
            }
            .signature {
              margin-top: 60px;
              font-size: 14px;
            }
            @media print {
              body { margin: 0; padding: 20px; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="letterhead">
            <h1>COSMOPOLITAN UNIVERSITY</h1>
            <p>Office of Academic Affairs</p>
            <p>123 University Road, Academic City</p>
            <p>Email: academics@cosmopolitan.edu | Tel: +234 XXX XXX XXXX</p>
          </div>

          <div class="reference">
            <strong>Ref: ${letter.referenceNumber}</strong>
          </div>

          <div class="date">
            ${format(new Date(letter.issueDate), 'MMMM dd, yyyy')}
          </div>

          <div class="recipient">
            <strong>The Human Resources Manager</strong><br>
            ${letter.companyName}<br>
            ${letter.companyAddress}
          </div>

          <div class="subject">
            <strong>Subject: INTERNSHIP PLACEMENT REQUEST</strong>
          </div>

          <div class="salutation">
            Dear Sir/Madam,
          </div>

          <div class="content">
            <p>
              This is to introduce <strong>${letter.studentName}</strong> (Student ID: <strong>${letter.studentId}</strong>),
              a bonafide student of Cosmopolitan University, currently enrolled in the <strong>${letter.course}</strong>
              programme at Level <strong>${letter.level}</strong>.
            </p>

            <p>
              As part of the academic curriculum requirements, our students are required to undergo practical
              industrial training to gain hands-on experience in their field of study. We hereby request that
              you consider accepting the above-named student for an internship placement at your esteemed organization.
            </p>

            <p><strong>Internship Details:</strong></p>
            <div class="student-details">
              <p><strong>Position/Role:</strong> ${letter.position}</p>
              <p><strong>Proposed Start Date:</strong> ${format(new Date(letter.startDate), 'MMMM dd, yyyy')}</p>
              <p><strong>Duration:</strong> ${letter.duration} Month${letter.duration > 1 ? 's' : ''}</p>
            </div>

            <p>
              The student is expected to adhere to your organization's rules, regulations, and work culture
              during the internship period. We assure you that the student will conduct themselves professionally
              and represent the university with integrity.
            </p>

            <p>
              The university would greatly appreciate your cooperation in providing this valuable learning
              opportunity to our student. Upon acceptance, we kindly request that you provide us with details
              of the assigned supervisor and the formal acceptance documentation.
            </p>

            <p>
              Should you require any further information or clarification, please do not hesitate to contact
              our office at the above address.
            </p>
          </div>

          <div class="closing">
            <p>Thank you for your consideration and support.</p>
            <p>Yours faithfully,</p>
          </div>

          <div class="signature">
            <p><strong>_______________________</strong></p>
            <p><strong>Dr. Academic Coordinator</strong></p>
            <p>Dean, Academic Affairs</p>
            <p>Cosmopolitan University</p>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Internship Letter - ${letter.referenceNumber}</title>
          <style>
            body {
              font-family: 'Times New Roman', Times, serif;
              line-height: 1.6;
              max-width: 800px;
              margin: 40px auto;
              padding: 20px;
              color: #000;
            }
            .letterhead {
              text-align: center;
              margin-bottom: 40px;
              border-bottom: 3px solid #000;
              padding-bottom: 20px;
            }
            .letterhead h1 {
              font-size: 24px;
              margin: 0;
              color: #000;
            }
            .letterhead p {
              margin: 5px 0;
              font-size: 14px;
            }
            .reference {
              margin: 30px 0;
              font-size: 14px;
            }
            .date {
              margin-bottom: 30px;
              font-size: 14px;
            }
            .recipient {
              margin-bottom: 30px;
              font-size: 14px;
            }
            .subject {
              margin: 20px 0;
              font-weight: bold;
              text-decoration: underline;
              font-size: 14px;
            }
            .salutation {
              margin: 20px 0;
              font-size: 14px;
            }
            .content {
              text-align: justify;
              margin: 20px 0;
              font-size: 14px;
            }
            .content p {
              margin: 15px 0;
            }
            .student-details {
              margin: 20px 0;
              padding-left: 40px;
              font-size: 14px;
            }
            .closing {
              margin-top: 40px;
              font-size: 14px;
            }
            .signature {
              margin-top: 60px;
              font-size: 14px;
            }
            @media print {
              body { margin: 0; padding: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="letterhead">
            <h1>COSMOPOLITAN UNIVERSITY</h1>
            <p>Office of Academic Affairs</p>
            <p>123 University Road, Academic City</p>
            <p>Email: academics@cosmopolitan.edu | Tel: +234 XXX XXX XXXX</p>
          </div>

          <div class="reference">
            <strong>Ref: ${letter.referenceNumber}</strong>
          </div>

          <div class="date">
            ${format(new Date(letter.issueDate), 'MMMM dd, yyyy')}
          </div>

          <div class="recipient">
            <strong>The Human Resources Manager</strong><br>
            ${letter.companyName}<br>
            ${letter.companyAddress}
          </div>

          <div class="subject">
            <strong>Subject: INTERNSHIP PLACEMENT REQUEST</strong>
          </div>

          <div class="salutation">
            Dear Sir/Madam,
          </div>

          <div class="content">
            <p>
              This is to introduce <strong>${letter.studentName}</strong> (Student ID: <strong>${letter.studentId}</strong>),
              a bonafide student of Cosmopolitan University, currently enrolled in the <strong>${letter.course}</strong>
              programme at Level <strong>${letter.level}</strong>.
            </p>

            <p>
              As part of the academic curriculum requirements, our students are required to undergo practical
              industrial training to gain hands-on experience in their field of study. We hereby request that
              you consider accepting the above-named student for an internship placement at your esteemed organization.
            </p>

            <p><strong>Internship Details:</strong></p>
            <div class="student-details">
              <p><strong>Position/Role:</strong> ${letter.position}</p>
              <p><strong>Proposed Start Date:</strong> ${format(new Date(letter.startDate), 'MMMM dd, yyyy')}</p>
              <p><strong>Duration:</strong> ${letter.duration} Month${letter.duration > 1 ? 's' : ''}</p>
            </div>

            <p>
              The student is expected to adhere to your organization's rules, regulations, and work culture
              during the internship period. We assure you that the student will conduct themselves professionally
              and represent the university with integrity.
            </p>

            <p>
              The university would greatly appreciate your cooperation in providing this valuable learning
              opportunity to our student. Upon acceptance, we kindly request that you provide us with details
              of the assigned supervisor and the formal acceptance documentation.
            </p>

            <p>
              Should you require any further information or clarification, please do not hesitate to contact
              our office at the above address.
            </p>
          </div>

          <div class="closing">
            <p>Thank you for your consideration and support.</p>
            <p>Yours faithfully,</p>
          </div>

          <div class="signature">
            <p><strong>_______________________</strong></p>
            <p><strong>Dr. Academic Coordinator</strong></p>
            <p>Dean, Academic Affairs</p>
            <p>Cosmopolitan University</p>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Internship Letter Preview
          </DialogTitle>
          <DialogDescription>
            Reference: {letter.referenceNumber} | Issued: {format(new Date(letter.issueDate), 'MMM dd, yyyy')}
          </DialogDescription>
        </DialogHeader>

        {/* Letter Preview */}
        <div className="border rounded-lg p-6 bg-white text-black max-h-[60vh] overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-4 font-serif"
          >
            {/* Letterhead */}
            <div className="text-center border-b-2 border-black pb-4 mb-6">
              <h1 className="text-2xl font-bold">COSMOPOLITAN UNIVERSITY</h1>
              <p className="text-sm">Office of Academic Affairs</p>
              <p className="text-sm">123 University Road, Academic City</p>
              <p className="text-sm">Email: academics@cosmopolitan.edu | Tel: +234 XXX XXX XXXX</p>
            </div>

            {/* Reference */}
            <div className="font-semibold">Ref: {letter.referenceNumber}</div>

            {/* Date */}
            <div>{format(new Date(letter.issueDate), 'MMMM dd, yyyy')}</div>

            {/* Recipient */}
            <div>
              <strong>The Human Resources Manager</strong>
              <br />
              {letter.companyName}
              <br />
              {letter.companyAddress}
            </div>

            {/* Subject */}
            <div className="font-bold underline">Subject: INTERNSHIP PLACEMENT REQUEST</div>

            {/* Salutation */}
            <div>Dear Sir/Madam,</div>

            {/* Body */}
            <div className="space-y-4 text-justify">
              <p>
                This is to introduce <strong>{letter.studentName}</strong> (Student ID:{' '}
                <strong>{letter.studentId}</strong>), a bonafide student of Cosmopolitan
                University, currently enrolled in the <strong>{letter.course}</strong> programme at
                Level <strong>{letter.level}</strong>.
              </p>

              <p>
                As part of the academic curriculum requirements, our students are required to
                undergo practical industrial training to gain hands-on experience in their field of
                study. We hereby request that you consider accepting the above-named student for an
                internship placement at your esteemed organization.
              </p>

              <p>
                <strong>Internship Details:</strong>
              </p>
              <div className="pl-8">
                <p>
                  <strong>Position/Role:</strong> {letter.position}
                </p>
                <p>
                  <strong>Proposed Start Date:</strong>{' '}
                  {format(new Date(letter.startDate), 'MMMM dd, yyyy')}
                </p>
                <p>
                  <strong>Duration:</strong> {letter.duration} Month
                  {letter.duration > 1 ? 's' : ''}
                </p>
              </div>

              <p>
                The student is expected to adhere to your organization&apos;s rules, regulations,
                and work culture during the internship period. We assure you that the student will
                conduct themselves professionally and represent the university with integrity.
              </p>

              <p>
                The university would greatly appreciate your cooperation in providing this valuable
                learning opportunity to our student. Upon acceptance, we kindly request that you
                provide us with details of the assigned supervisor and the formal acceptance
                documentation.
              </p>

              <p>
                Should you require any further information or clarification, please do not hesitate
                to contact our office at the above address.
              </p>
            </div>

            {/* Closing */}
            <div className="mt-6">
              <p>Thank you for your consideration and support.</p>
              <p>Yours faithfully,</p>
            </div>

            {/* Signature */}
            <div className="mt-16">
              <p>
                <strong>_______________________</strong>
              </p>
              <p>
                <strong>Dr. Academic Coordinator</strong>
              </p>
              <p>Dean, Academic Affairs</p>
              <p>Cosmopolitan University</p>
            </div>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={handlePrint} className="gap-2">
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button onClick={handleDownload} className="gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
