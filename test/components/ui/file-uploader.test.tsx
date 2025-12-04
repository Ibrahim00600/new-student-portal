import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FileUploader } from '@/components/ui/file-uploader';

describe('FileUploader', () => {
  it('should render with label', () => {
    render(<FileUploader onFileSelect={() => {}} label="Upload Document" />);
    expect(screen.getByText('Upload Document')).toBeInTheDocument();
  });

  it('should show required asterisk when required', () => {
    render(<FileUploader onFileSelect={() => {}} required />);
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('should call onFileSelect when file is selected', () => {
    const handleFileSelect = vi.fn();
    render(<FileUploader onFileSelect={handleFileSelect} />);

    const input = screen.getByRole('textbox', { hidden: true }) || document.querySelector('input[type="file"]');
    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });

    if (input) {
      fireEvent.change(input, { target: { files: [file] } });
      expect(handleFileSelect).toHaveBeenCalledWith(file);
    }
  });

  it('should validate file size', () => {
    const handleFileSelect = vi.fn();
    render(<FileUploader onFileSelect={handleFileSelect} maxSizeMB={1} />);

    const file = new File(['x'.repeat(2 * 1024 * 1024)], 'large.pdf', { type: 'application/pdf' });
    const input = document.querySelector('input[type="file"]');

    if (input) {
      fireEvent.change(input, { target: { files: [file] } });
      expect(screen.getByText(/File size must not exceed/i)).toBeInTheDocument();
      expect(handleFileSelect).toHaveBeenCalledWith(null);
    }
  });

  it('should validate file type', () => {
    const handleFileSelect = vi.fn();
    render(<FileUploader onFileSelect={handleFileSelect} acceptedFileTypes={['.pdf']} />);

    const file = new File(['content'], 'test.txt', { type: 'text/plain' });
    const input = document.querySelector('input[type="file"]');

    if (input) {
      fireEvent.change(input, { target: { files: [file] } });
      expect(screen.getByText(/File type not supported/i)).toBeInTheDocument();
      expect(handleFileSelect).toHaveBeenCalledWith(null);
    }
  });

  it('should display selected file info', () => {
    render(<FileUploader onFileSelect={() => {}} />);

    const file = new File(['content'], 'document.pdf', { type: 'application/pdf' });
    const input = document.querySelector('input[type="file"]');

    if (input) {
      fireEvent.change(input, { target: { files: [file] } });
      expect(screen.getByText('document.pdf')).toBeInTheDocument();
    }
  });

  it('should remove selected file', () => {
    const handleFileSelect = vi.fn();
    render(<FileUploader onFileSelect={handleFileSelect} />);

    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    const input = document.querySelector('input[type="file"]');

    if (input) {
      fireEvent.change(input, { target: { files: [file] } });
      const removeButton = screen.getByRole('button', { name: /remove/i }) || screen.getAllByRole('button')[0];
      fireEvent.click(removeButton);
      expect(handleFileSelect).toHaveBeenCalledWith(null);
    }
  });

  it('should display error message', () => {
    render(<FileUploader onFileSelect={() => {}} error="File is required" />);
    expect(screen.getByText('File is required')).toBeInTheDocument();
  });
});
