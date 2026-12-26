'use client';

import { extractApiError } from '@/lib/api';
import { travelService } from '@/services/travel.service';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const contactSchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  preferredDestination: z.string().optional(),
  message: z.string().min(5, 'Please tell us a little about your journey'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactSection({
  email = 'info@yourtravelcompany.com',
  phone = '+94 77 123 4567',
  location = 'Sri Lanka',
  destinationOptions = ['Sri Lanka', 'Maldives', 'Bali', 'Switzerland', 'Dubai', 'Paris'],
}: {
  email?: string;
  phone?: string;
  location?: string;
  destinationOptions?: string[];
}) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      preferredDestination: '',
      message: '',
    },
  });

  async function onSubmit(data: ContactFormValues) {
    setStatus('submitting');
    setErrorMsg(null);
    try {
      await travelService.submitInquiry(data);
      setStatus('sent');
      reset();
      setTimeout(() => {
        setStatus('idle');
      }, 3500);
    } catch (err) {
      setStatus('error');
      setErrorMsg(extractApiError(err));
    }
  }

  return (
    <section id="contact" className="section" aria-label="Contact us section">
      <div className="section-inner">
        <div className="contact-grid">
          <div className="contact-info">
            <div className="reveal">
              <div className="section-label" aria-hidden="true">
                05 — Contact Us
              </div>
              <h2 className="section-heading">
                LET&apos;S MAKE YOUR
                <br />
                NEXT JOURNEY
                <br />
                UNFORGETTABLE
              </h2>
              <p className="section-subheading">Your Next Adventure Starts With a Conversation.</p>
              <p className="section-desc">
                Have a destination in mind? Let us help you plan your perfect getaway. Contact our
                team and start planning your next unforgettable experience.
              </p>
            </div>

            <div className="contact-details">
              <div className="contact-item reveal delay-1">
                <div className="contact-icon" aria-hidden="true">
                  <i className="fas fa-envelope" />
                </div>
                <div className="contact-item-text">
                  <h4>Email</h4>
                  <a href={`mailto:${email}`}>{email}</a>
                </div>
              </div>

              <div className="contact-item reveal delay-2">
                <div className="contact-icon" aria-hidden="true">
                  <i className="fas fa-phone-alt" />
                </div>
                <div className="contact-item-text">
                  <h4>Phone</h4>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a>
                </div>
              </div>

              <div className="contact-item reveal delay-3">
                <div className="contact-icon" aria-hidden="true">
                  <i className="fas fa-map-marker-alt" />
                </div>
                <div className="contact-item-text">
                  <h4>Location</h4>
                  <p>{location}</p>
                </div>
              </div>
            </div>

            <div className="reveal delay-4">
              <div className="social-links" aria-label="Social media links">
                <a href="#" className="social-link" aria-label="Follow us on Facebook" id="social-fb">
                  <i className="fab fa-facebook-f" />
                </a>
                <a href="#" className="social-link" aria-label="Follow us on Instagram" id="social-ig">
                  <i className="fab fa-instagram" />
                </a>
                <a href="#" className="social-link" aria-label="Follow us on Twitter" id="social-tw">
                  <i className="fab fa-twitter" />
                </a>
                <a href="#" className="social-link" aria-label="Follow us on YouTube" id="social-yt">
                  <i className="fab fa-youtube" />
                </a>
                <a href="#" className="social-link" aria-label="Follow us on WhatsApp" id="social-wa">
                  <i className="fab fa-whatsapp" />
                </a>
              </div>
            </div>
          </div>

          <div className="contact-form-wrap reveal-right">
            <h3>Send Us a Message</h3>
            <p>Fill in the form and we&apos;ll get back to you within 24 hours.</p>

            <form
              id="contact-form"
              noValidate
              aria-label="Contact form"
              onSubmit={handleSubmit(onSubmit)}
            >
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="full-name">Full Name</label>
                  <input
                    type="text"
                    id="full-name"
                    placeholder="Your full name"
                    autoComplete="name"
                    {...register('fullName')}
                  />
                  {errors.fullName && (
                    <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                      {errors.fullName.message}
                    </span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    placeholder="your@email.com"
                    autoComplete="email"
                    {...register('email')}
                  />
                  {errors.email && (
                    <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                      {errors.email.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    placeholder="+94 77 000 0000"
                    autoComplete="tel"
                    {...register('phone')}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="destination">Preferred Destination</label>
                  <select id="destination" {...register('preferredDestination')}>
                    <option value="">Select destination</option>
                    {destinationOptions.map((opt) => (
                      <option key={opt} value={opt.toLowerCase().replace(/\s+/g, '-')}>
                        {opt}
                      </option>
                    ))}
                    <option value="other">Other Destination</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  placeholder="Tell us about your dream journey…"
                  {...register('message')}
                />
                {errors.message && (
                  <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                    {errors.message.message}
                  </span>
                )}
              </div>

              {errorMsg && (
                <div className="ct-alert ct-alert-error" role="alert">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="form-submit"
                id="contact-submit-btn"
                disabled={status === 'submitting'}
                style={
                  status === 'sent'
                    ? { background: 'linear-gradient(135deg, #2ecc71, #27ae60)' }
                    : undefined
                }
              >
                {status === 'submitting' ? (
                  'Sending…'
                ) : status === 'sent' ? (
                  '✓ Message Sent!'
                ) : (
                  <>
                    <i className="fas fa-paper-plane" aria-hidden="true" />
                    &nbsp; Contact Us
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
