'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { PublicHeader } from '@/components/layout';
import {
  Alert,
  AvatarUpload,
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  Select,
  Textarea,
  useToast,
} from '@/components/ui';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  CheckIcon,
  EditIcon,
  MapPinIcon,
  SearchIcon,
  ShieldCheckIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import {
  ADDITIONAL_CAPABILITY_IDS,
  CAPABILITY_DEFINITIONS,
  CapabilityId,
  getCapabilityDefinition,
} from '@/types/capabilities';
import { submitOnboardingProfile } from '@/services/capabilities';
import { uploadAvatar } from '@/services/profile';
import { NIGERIA_STATES_SUGGESTIONS, TARABA_LOCATIONS } from '@/lib/categoryMedia';

function CapabilityIcon({ id }: { id: CapabilityId }) {
  switch (id) {
    case 'find_services':
      return <SearchIcon size={20} />;
    case 'offer_services':
      return <WrenchIcon size={20} />;
    case 'find_employment':
      return <BriefcaseIcon size={20} />;
    case 'hire_workers':
      return <UsersIcon size={20} />;
    case 'business':
      return <BuildingIcon size={20} />;
  }
}

const TARABA_LGAS = [
  'Jalingo',
  'Wukari',
  'Bali',
  'Takum',
  'Sardauna (Gembu)',
  'Zing',
  'Ibi',
  'Lau',
  'Gassol',
  'Donga',
  'Karim Lamido',
  'Kurmi',
  'Ussa',
  'Yorro',
  'Ardo-Kola',
  'Gashaka',
];

const STEPS = [
  { id: 1, label: 'Personal & Location' },
  { id: 2, label: 'Capabilities' },
  { id: 3, label: 'Workspace Setup' },
  { id: 4, label: 'Review & Submit' },
] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { initialized } = useRequireAuth();
  const { profile, capabilities, refreshProfile } = useAuth();
  const token = useAuthToken();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [completed, setCompleted] = useState(false);

  // Step 1: Personal + Location
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [stateName, setStateName] = useState('Taraba');
  const [lga, setLga] = useState('Jalingo');
  const [city, setCity] = useState('Jalingo');
  const [address, setAddress] = useState('');

  // Step 2: Capabilities
  const [selectedCaps, setSelectedCaps] = useState<CapabilityId[]>([]);

  // Step 3: Conditional capability setup forms
  const [providerBizName, setProviderBizName] = useState('');
  const [providerCategory, setProviderCategory] = useState('Plumbing');
  const [providerYears, setProviderYears] = useState('3');
  const [providerBio, setProviderBio] = useState('');

  const [empTradeFocus, setEmpTradeFocus] = useState('');
  const [empExpLevel, setEmpExpLevel] = useState('Intermediate (2–4 years)');
  const [empType, setEmpType] = useState('Full-time');

  const [hireEmployerName, setHireEmployerName] = useState('');
  const [hireNeed, setHireNeed] = useState('');
  const [hireLocation, setHireLocation] = useState('Jalingo, Taraba State');

  const [bizName, setBizName] = useState('');
  const [bizCategory, setBizCategory] = useState('Hardware & Building Materials');
  const [bizLocation, setBizLocation] = useState('Jalingo, Taraba State');
  const [bizPhone, setBizPhone] = useState('');

  useEffect(() => {
    if (!profile) return;
    setFirstName((prev) => prev || profile.first_name || '');
    setLastName((prev) => prev || profile.last_name || '');
    setPhone((prev) => prev || profile.phone || '');
    setStateName((prev) => prev || profile.state || 'Taraba');
    setCity((prev) => prev || profile.city || 'Jalingo');
    setAddress((prev) => prev || profile.address || '');
    if (profile.lga) setLga(profile.lga);
  }, [profile]);

  function toggleCapability(id: CapabilityId) {
    setSelectedCaps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleAvatarUpload(file: File) {
    if (!token) return;
    await uploadAvatar(token, file);
    await refreshProfile();
    showToast({ message: 'Profile photograph uploaded.', variant: 'success' });
  }

  function handleNextFromStep1() {
    if (!firstName.trim() || !lastName.trim()) {
      setNotice('Please provide your first and last name before continuing.');
      return;
    }
    setNotice('');
    setStep(2);
  }

  function handleNextFromStep2() {
    setNotice('');
    if (selectedCaps.length === 0) {
      setStep(4);
    } else {
      setStep(3);
    }
  }

  async function handleFinalSubmit() {
    setNotice('');
    setSubmitting(true);
    try {
      const combinedCaps = Array.from(
        new Set<CapabilityId>(['find_services', ...capabilities, ...selectedCaps])
      );

      const res = await submitOnboardingProfile(
        token,
        {
          personal: {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            phone: phone.trim(),
            state: stateName.trim(),
            lga: lga.trim(),
            city: city.trim(),
            address: address.trim(),
            avatar_selected: Boolean(profile?.avatar_url),
          },
          capabilities: combinedCaps,
          setup: {
            ...(selectedCaps.includes('offer_services')
              ? {
                  offer_services: {
                    business_name: providerBizName.trim(),
                    primary_category: providerCategory,
                    years_experience: providerYears,
                    bio: providerBio.trim(),
                  },
                }
              : {}),
            ...(selectedCaps.includes('find_employment')
              ? {
                  find_employment: {
                    trade_focus: empTradeFocus.trim(),
                    experience_level: empExpLevel,
                    preferred_type: empType,
                  },
                }
              : {}),
            ...(selectedCaps.includes('hire_workers')
              ? {
                  hire_workers: {
                    employer_name: hireEmployerName.trim(),
                    hiring_need: hireNeed.trim(),
                    location: hireLocation.trim(),
                  },
                }
              : {}),
            ...(selectedCaps.includes('business')
              ? {
                  business: {
                    business_name: bizName.trim(),
                    category: bizCategory,
                    location: bizLocation.trim(),
                    contact_phone: bizPhone.trim(),
                  },
                }
              : {}),
          },
        },
        profile?.user_id
      );

      await refreshProfile();
      setCompleted(true);
      setNotice(
        selectedCaps.includes('offer_services')
          ? 'Your profile and Offer Services capability are now active! You can post services and receive requests in Provider Studio.'
          : res.message || 'Your HandyNG account setup has been saved.'
      );
      showToast({ message: 'Account setup saved.', variant: 'success' });
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save onboarding details.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!initialized) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col">
        <PublicHeader />
        <main className="flex flex-1 items-center justify-center px-4">
          <LoadingState label="Preparing your HandyNG onboarding…" />
        </main>
      </div>
    );
  }

  const additionalCaps = CAPABILITY_DEFINITIONS.filter((cap) =>
    ADDITIONAL_CAPABILITY_IDS.includes(cap.id)
  );
  const combinedActiveOrSelected = Array.from(
    new Set<CapabilityId>(['find_services', ...capabilities, ...selectedCaps])
  );

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <PublicHeader />

      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Header & Stepper */}
          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="primary" size="md">
                    Step {step} of 4
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                    <MapPinIcon size={13} className="text-brand" />
                    Taraba-First Marketplace
                  </span>
                </div>
                <h1 className="mt-2 text-xl font-bold text-ink sm:text-2xl">
                  Set Up Your Unified HandyNG Account
                </h1>
              </div>

              <Link
                href="/dashboard"
                className="text-xs font-semibold text-ink-secondary hover:text-brand transition-colors"
              >
                Skip to Account Hub &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-3 pt-1">
              {STEPS.map((item) => {
                const active = step === item.id;
                const done = step > item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id <= step) setStep(item.id);
                    }}
                    className="text-left space-y-1.5"
                  >
                    <div
                      className={`h-2 rounded-full transition-colors ${
                        done || active ? 'bg-brand' : 'bg-line'
                      }`}
                    />
                    <p
                      className={`text-[11px] sm:text-xs ${
                        active
                          ? 'font-semibold text-brand'
                          : done
                            ? 'font-medium text-ink'
                            : 'text-ink-muted'
                      }`}
                    >
                      {item.id}. {item.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {notice && (
            <Alert variant={completed ? 'info' : 'warning'} onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          {/* STEP 1: Personal Details + Avatar + State/LGA/City/Address */}
          {step === 1 && (
            <Card padding="lg" className="space-y-6">
              <div className="border-b border-line pb-4">
                <h2 className="text-lg font-semibold text-ink">
                  Personal Profile &amp; Primary Location
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  One HandyNG profile powers every capability you enable—from hiring artisans in
                  Jalingo to offering services or posting local jobs.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-line bg-canvas/70 p-6 text-center">
                  <AvatarUpload
                    currentUrl={profile?.avatar_url ?? null}
                    name={`${firstName || profile?.first_name || 'Handy'} ${lastName || profile?.last_name || 'User'}`}
                    onUpload={handleAvatarUpload}
                    size={96}
                  />
                  <p className="mt-3 text-xs text-ink-muted leading-relaxed">
                    Optional profile photograph. Initials are shown automatically if skipped.
                  </p>
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="First name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Amina"
                  />
                  <Input
                    label="Last name"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Danladi"
                  />
                  <Input
                    label="Phone number"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 803 000 0000"
                  />
                  <Select
                    label="State"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                  >
                    {NIGERIA_STATES_SUGGESTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st === 'Taraba' ? 'Taraba State (Launch Region)' : st}
                      </option>
                    ))}
                  </Select>

                  <Select
                    label="Local Government Area (LGA)"
                    value={lga}
                    onChange={(e) => setLga(e.target.value)}
                  >
                    {TARABA_LGAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                    <option value="Other LGA">Other LGA outside Taraba</option>
                  </Select>

                  <Input
                    label="City / Town / Community"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    list="onboarding-city-list"
                    placeholder="e.g. Jalingo, Sabon Gari, Mile Six"
                  />
                  <datalist id="onboarding-city-list">
                    {TARABA_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc} />
                    ))}
                  </datalist>

                  <div className="sm:col-span-2">
                    <Input
                      label="Street Address / Landmark"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. Opposite Specialist Hospital Road, Jalingo"
                      hint="Kept private; only shared on approved requests"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-ink-secondary hover:text-ink"
                >
                  Cancel and go to Account Hub
                </Link>
                <Button
                  type="button"
                  size="lg"
                  onClick={handleNextFromStep1}
                  rightIcon={<ArrowRightIcon size={16} />}
                >
                  Continue to Capabilities
                </Button>
              </div>
            </Card>
          )}

          {/* STEP 2: Multi-Capability Selection + Skip Option */}
          {step === 2 && (
            <div className="space-y-5">
              <Card padding="md" className="border-brand-border bg-brand-subtle/60">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                      <SearchIcon size={20} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-ink">
                          Find &amp; Hire Artisans
                        </h2>
                        <Badge variant="primary" size="sm" icon={<CheckCircleIcon size={12} />}>
                          Always Included
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary">
                        Every HandyNG account can browse verified providers, send structured service
                        requests, and track jobs.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {additionalCaps.map((cap) => {
                  const alreadyActive = capabilities.includes(cap.id);
                  const isSelected = alreadyActive || selectedCaps.includes(cap.id);

                  return (
                    <button
                      key={cap.id}
                      type="button"
                      disabled={alreadyActive}
                      onClick={() => toggleCapability(cap.id)}
                      aria-pressed={isSelected}
                      className={`group flex h-full flex-col rounded-2xl border-2 p-5 text-left transition-all ${
                        alreadyActive
                          ? 'border-brand-border bg-brand-subtle/40 cursor-default'
                          : isSelected
                            ? 'border-brand bg-surface shadow-card cursor-pointer'
                            : 'border-line bg-surface hover:border-brand-border cursor-pointer'
                      }`}
                    >
                      <div className="flex w-full items-start justify-between gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                            isSelected
                              ? 'border-brand-border bg-brand-light text-brand'
                              : 'border-line bg-canvas text-ink-secondary'
                          }`}
                        >
                          <CapabilityIcon id={cap.id} />
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            isSelected
                              ? 'border-brand bg-brand text-white'
                              : 'border-line-strong bg-surface'
                          }`}
                        >
                          {isSelected && <CheckIcon size={12} />}
                        </span>
                      </div>
                      <div className="mt-3.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-ink">{cap.title}</h3>
                          {alreadyActive && (
                            <Badge variant="primary" size="sm">
                              Active
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-ink-secondary leading-relaxed">
                          {cap.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <Card padding="md">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    leftIcon={<ArrowLeftIcon size={16} />}
                    onClick={() => setStep(1)}
                  >
                    Back to Personal Info
                  </Button>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setSelectedCaps([]);
                        setStep(4);
                      }}
                    >
                      Skip Extra Capabilities
                    </Button>
                    <Button
                      type="button"
                      onClick={handleNextFromStep2}
                      rightIcon={<ArrowRightIcon size={16} />}
                    >
                      {selectedCaps.length > 0 ? 'Configure Selected Workspaces' : 'Review & Finish'}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* STEP 3: Conditional Setup Sections for Selected Capabilities */}
          {step === 3 && (
            <div className="space-y-5">
              {selectedCaps.includes('offer_services') && (
                <Card padding="lg" className="space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-line pb-3">
                    <WrenchIcon size={18} className="text-brand" />
                    <h2 className="text-base font-semibold text-ink">
                      Service Provider Setup (Offer Services)
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Workshop / Business Name"
                      value={providerBizName}
                      onChange={(e) => setProviderBizName(e.target.value)}
                      placeholder="e.g. Bello Solar & Electrical"
                    />
                    <Select
                      label="Primary Trade Category"
                      value={providerCategory}
                      onChange={(e) => setProviderCategory(e.target.value)}
                    >
                      <option value="Plumbing">Plumbing</option>
                      <option value="Electrical">Electrical &amp; Solar</option>
                      <option value="Carpentry">Carpentry &amp; Furniture</option>
                      <option value="AC & Refrigeration">AC &amp; Refrigeration</option>
                      <option value="Painting">Painting</option>
                      <option value="Cleaning">Cleaning</option>
                      <option value="Mechanic">Mechanic &amp; Auto</option>
                      <option value="Tailoring">Tailoring</option>
                    </Select>
                    <Input
                      label="Years of Experience"
                      type="number"
                      min={0}
                      value={providerYears}
                      onChange={(e) => setProviderYears(e.target.value)}
                    />
                  </div>
                  <Textarea
                    label="Short Bio &amp; Service Coverage"
                    rows={3}
                    value={providerBio}
                    onChange={(e) => setProviderBio(e.target.value)}
                    placeholder="Describe your trade specialties and areas you cover in Jalingo or Taraba State..."
                  />
                </Card>
              )}

              {selectedCaps.includes('find_employment') && (
                <Card padding="lg" className="space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-line pb-3">
                    <BriefcaseIcon size={18} className="text-brand" />
                    <h2 className="text-base font-semibold text-ink">
                      Employment Preferences (Find Employment)
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Trade or Role Focus"
                      value={empTradeFocus}
                      onChange={(e) => setEmpTradeFocus(e.target.value)}
                      placeholder="e.g. Electrical Technician, Welder"
                    />
                    <Select
                      label="Experience Level"
                      value={empExpLevel}
                      onChange={(e) => setEmpExpLevel(e.target.value)}
                    >
                      <option value="Apprentice / Entry Level">Apprentice / Entry Level</option>
                      <option value="Intermediate (2–4 years)">Intermediate (2–4 years)</option>
                      <option value="Experienced (5+ years)">Experienced (5+ years)</option>
                    </Select>
                    <Select
                      label="Preferred Engagement"
                      value={empType}
                      onChange={(e) => setEmpType(e.target.value)}
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Apprenticeship">Apprenticeship</option>
                    </Select>
                  </div>
                </Card>
              )}

              {selectedCaps.includes('hire_workers') && (
                <Card padding="lg" className="space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-line pb-3">
                    <UsersIcon size={18} className="text-brand" />
                    <h2 className="text-base font-semibold text-ink">
                      Employer Profile (Hire Workers)
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Employer / Workshop / Household Name"
                      value={hireEmployerName}
                      onChange={(e) => setHireEmployerName(e.target.value)}
                      placeholder="e.g. Kwararafa Site Contractors"
                    />
                    <Input
                      label="Primary Hiring Need"
                      value={hireNeed}
                      onChange={(e) => setHireNeed(e.target.value)}
                      placeholder="e.g. Apprentice Carpenter, Site Plumber"
                    />
                    <Input
                      label="Hiring Location"
                      value={hireLocation}
                      onChange={(e) => setHireLocation(e.target.value)}
                    />
                  </div>
                </Card>
              )}

              {selectedCaps.includes('business') && (
                <Card padding="lg" className="space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-line pb-3">
                    <BuildingIcon size={18} className="text-brand" />
                    <h2 className="text-base font-semibold text-ink">
                      Business &amp; Advertising Profile
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Input
                      label="Business / Store Name"
                      value={bizName}
                      onChange={(e) => setBizName(e.target.value)}
                      placeholder="e.g. Barde Tools & Supply"
                    />
                    <Select
                      label="Business Category"
                      value={bizCategory}
                      onChange={(e) => setBizCategory(e.target.value)}
                    >
                      <option value="Hardware & Building Materials">
                        Hardware &amp; Building Materials
                      </option>
                      <option value="Solar & Electrical Supplies">
                        Solar &amp; Electrical Supplies
                      </option>
                      <option value="Paints & Surface Finishes">Paints &amp; Surface Finishes</option>
                      <option value="Tools & Equipment Rental">Tools &amp; Equipment Rental</option>
                    </Select>
                    <Input
                      label="Store Location"
                      value={bizLocation}
                      onChange={(e) => setBizLocation(e.target.value)}
                    />
                    <Input
                      label="Business Phone"
                      value={bizPhone}
                      onChange={(e) => setBizPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                    />
                  </div>
                </Card>
              )}

              <Card padding="md">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    leftIcon={<ArrowLeftIcon size={16} />}
                    onClick={() => setStep(2)}
                  >
                    Back to Capabilities
                  </Button>
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => setStep(4)}
                    rightIcon={<ArrowRightIcon size={16} />}
                  >
                    Review Full Summary
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {/* STEP 4: Full Review Summary with Edit buttons + Honest Submission */}
          {step === 4 && (
            <Card padding="lg" className="space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <h2 className="text-xl font-bold text-ink">Review Your Onboarding Summary</h2>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Verify your personal details, location, and selected workspaces before saving.
                  </p>
                </div>
                {completed && (
                  <Badge variant="success" size="md" icon={<CheckCircleIcon size={13} />}>
                    Saved
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Personal summary */}
                <div className="rounded-xl border border-line bg-canvas/70 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">1. Personal &amp; Location</h3>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                    >
                      <EditIcon size={12} />
                      Edit
                    </button>
                  </div>
                  <dl className="space-y-1.5 text-xs text-ink-secondary">
                    <div className="flex justify-between gap-2">
                      <dt>Full Name</dt>
                      <dd className="font-medium text-ink">
                        {firstName} {lastName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Phone</dt>
                      <dd className="font-medium text-ink">{phone || 'Not provided'}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Location</dt>
                      <dd className="font-medium text-ink">
                        {[city, lga, stateName].filter(Boolean).join(', ')}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Address</dt>
                      <dd className="font-medium text-ink truncate max-w-[200px]">
                        {address || 'Not provided'}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Capabilities summary */}
                <div className="rounded-xl border border-line bg-canvas/70 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">2. Selected Capabilities</h3>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                    >
                      <EditIcon size={12} />
                      Edit
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {combinedActiveOrSelected.map((id) => (
                      <Badge key={id} variant="primary" size="sm">
                        {getCapabilityDefinition(id).shortTitle}
                      </Badge>
                    ))}
                  </div>
                  {selectedCaps.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline pt-1"
                    >
                      <EditIcon size={12} />
                      Edit Workspace Setup Details
                    </button>
                  )}
                </div>
              </div>

              {selectedCaps.length > 0 && (
                <div className="rounded-xl border border-brand-border bg-brand-subtle/50 p-4 text-xs text-ink-secondary flex items-start gap-2.5">
                  <ShieldCheckIcon size={16} className="mt-0.5 shrink-0 text-brand" />
                  <p>
                    Your personal profile, selected capabilities, and provider workspace details will
                    activate immediately when you save.
                  </p>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  leftIcon={<ArrowLeftIcon size={16} />}
                  onClick={() => setStep(selectedCaps.length > 0 ? 3 : 2)}
                >
                  Back
                </Button>
                <div className="flex flex-wrap items-center gap-3">
                  {completed ? (
                    <>
                      {combinedActiveOrSelected.includes('offer_services') && (
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          onClick={() => router.push('/artisan/services')}
                        >
                          Post My Services
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="lg"
                        onClick={() => router.push('/dashboard')}
                        rightIcon={<ArrowRightIcon size={16} />}
                      >
                        Go to Account Hub
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      size="lg"
                      loading={submitting}
                      onClick={handleFinalSubmit}
                      rightIcon={<CheckCircleIcon size={16} />}
                    >
                      Save &amp; Enter Account Hub
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
