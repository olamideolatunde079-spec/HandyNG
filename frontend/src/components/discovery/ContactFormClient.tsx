'use client';

import { FormEvent, useState } from 'react';
import { Alert, Button, Card, Input, Textarea } from '@/components/ui';
import { InfoIcon, MailIcon, MessageSquareIcon } from '@/components/ui/Icons';

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactFormClient() {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [noticeVisible, setNoticeVisible] = useState(false);

  function validate(data: FormValues): FormErrors {
    const next: FormErrors = {};
    if (data.name.trim().length < 2) {
      next.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (data.subject.trim().length < 3) {
      next.subject = 'Please provide a brief subject (at least 3 characters).';
    }
    if (data.message.trim().length < 15) {
      next.message = 'Please enter a message of at least 15 characters.';
    }
    return next;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setNoticeVisible(false);
      return;
    }

    // Backend contact submission endpoint (/api/v1/contact) is not yet implemented.
    // Never pretend the message was delivered.
    setNoticeVisible(true);
  }

  return (
    <Card padding="lg">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
          <MessageSquareIcon size={18} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-ink">Send an Inquiry</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Questions about onboarding in Jalingo, artisan verification, or platform support.
          </p>
        </div>
      </div>

      <Alert variant="info" className="mb-6">
        <p className="font-semibold">Backend delivery endpoint pending</p>
        <p className="mt-0.5 text-ink-secondary">
          This contact form validates your inquiry on the frontend, but server-side message
          submission (/api/v1/contact) is not yet connected in the backend API.
        </p>
      </Alert>

      {noticeVisible && (
        <Alert variant="warning" className="mb-6">
          <p className="font-semibold">Message not transmitted &mdash; backend integration required</p>
          <p className="mt-0.5 text-ink-secondary">
            Your form details passed validation, however no message was sent because the backend
            contact submission endpoint (/api/v1/contact) has not been implemented yet.
          </p>
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            name="name"
            required
            value={values.name}
            onChange={(e) => setValues((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="e.g. Musa Ibrahim"
            error={errors.name}
          />
          <Input
            label="Email Address"
            name="email"
            type="email"
            required
            value={values.email}
            onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="you@example.com"
            leftIcon={<MailIcon size={16} />}
            error={errors.email}
          />
        </div>

        <Input
          label="Subject"
          name="subject"
          required
          value={values.subject}
          onChange={(e) => setValues((prev) => ({ ...prev, subject: e.target.value }))}
          placeholder="e.g. Artisan verification inquiry or partnership"
          error={errors.subject}
        />

        <Textarea
          label="Message"
          name="message"
          required
          rows={5}
          value={values.message}
          onChange={(e) => setValues((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="Describe how we can help..."
          error={errors.message}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <InfoIcon size={14} />
            <span>Fields marked with * are required.</span>
          </p>
          <Button type="submit" variant="primary" size="md">
            Validate Inquiry
          </Button>
        </div>
      </form>
    </Card>
  );
}
