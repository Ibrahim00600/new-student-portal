import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FloatLabelInput } from '@/components/ui/float-label-input';

describe('FloatLabelInput', () => {
  it('should render with label', () => {
    render(
      <FloatLabelInput
        label="Email"
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('should call onChange when value changes', () => {
    const handleChange = vi.fn();
    render(
      <FloatLabelInput
        label="Email"
        value=""
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'test@example.com' } });
    expect(handleChange).toHaveBeenCalledWith('test@example.com');
  });

  it('should display error message when error prop is provided', () => {
    render(
      <FloatLabelInput
        label="Email"
        value=""
        onChange={() => {}}
        error="Email is required"
      />
    );
    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });

  it('should show required asterisk when required', () => {
    render(
      <FloatLabelInput
        label="Email"
        value=""
        onChange={() => {}}
        required
      />
    );
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(
      <FloatLabelInput
        label="Email"
        value=""
        onChange={() => {}}
        disabled
      />
    );
    const input = screen.getByRole('textbox');
    expect(input).toBeDisabled();
  });

  it('should accept different input types', () => {
    const { rerender } = render(
      <FloatLabelInput
        label="Password"
        value=""
        onChange={() => {}}
        type="password"
      />
    );
    let input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    rerender(
      <FloatLabelInput
        label="Email"
        value=""
        onChange={() => {}}
        type="email"
      />
    );
    input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('type', 'email');
  });

  it('should handle focus and blur events', () => {
    render(
      <FloatLabelInput
        label="Email"
        value=""
        onChange={() => {}}
      />
    );

    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    fireEvent.blur(input);
  });

  it('should display value correctly', () => {
    render(
      <FloatLabelInput
        label="Email"
        value="test@example.com"
        onChange={() => {}}
      />
    );

    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('test@example.com');
  });
});
