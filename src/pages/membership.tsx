import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  CreditCard,
  Download,
  Info,
  Loader2,
  Printer,
  UserPlus,
} from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { formatDate, formatINR } from '@/lib/format'
import { submitMembership } from '@/lib/membership-api'
import HijabAvatar from '@/components/Membership/HijabAvatar'
import { downloadPng, printCard, renderIdCard } from '@/components/Membership/idCard'
import {
  DEMO_MODE,
  EDUCATION_OPTIONS,
  MAX_PHOTO_MB,
  PLANS,
  PROFESSION_OPTIONS,
  type Gender,
  type Membership,
  type MembershipApplication,
  type PlanId,
} from '@/data/membership'

interface FormValues {
  name: string
  gender: Gender | ''
  fatherName: string
  address: string
  masjid: string
  education: string
  profession: string
  professionOther: string
  plan: PlanId | ''
  photo: string | null
}

const EMPTY: FormValues = {
  name: '',
  gender: '',
  fatherName: '',
  address: '',
  masjid: '',
  education: '',
  profession: '',
  professionOther: '',
  plan: '',
  photo: null,
}

/** Reads the photo and shrinks it to at most 600px, so it stays small. */
function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 600 / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Not an image'))
    }
    img.src = url
  })
}

const required = (label: string) => ({
  validate: (v: string) => v.trim() !== '' || `${label} is required`,
})

function Steps({ step }: { step: 1 | 2 | 3 }) {
  const items = ['Details', 'Payment', 'ID Card']
  return (
    <ol className='flex items-center justify-center gap-2 sm:gap-4 mb-8 text-sm'>
      {items.map((label, i) => {
        const n = i + 1
        const active = n <= step
        return (
          <li key={label} className='flex items-center gap-2'>
            <span
              className={`h-7 w-7 rounded-full flex items-center justify-center font-semibold ${
                active ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
              }`}
            >
              {n}
            </span>
            <span className={active ? 'font-medium text-primary' : 'text-muted-foreground'}>
              {label}
            </span>
            {n < items.length && <span className='w-6 sm:w-10 h-px bg-gray-300' />}
          </li>
        )
      })}
    </ol>
  )
}

export default function MembershipPage() {
  const { toast } = useToast()
  const form = useForm<FormValues>({ defaultValues: EMPTY, mode: 'onTouched' })
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [application, setApplication] = useState<MembershipApplication | null>(null)
  const [paying, setPaying] = useState(false)
  const [membership, setMembership] = useState<Membership | null>(null)
  const [cardUrl, setCardUrl] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const gender = form.watch('gender')
  const profession = form.watch('profession')
  const photo = form.watch('photo')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  useEffect(() => {
    if (!membership) return
    renderIdCard(membership)
      .then(setCardUrl)
      .catch(() =>
        toast({ title: 'Could not create the ID card image', variant: 'destructive' })
      )
  }, [membership, toast])

  async function onPhotoChosen(file: File | undefined) {
    if (!file) return
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      form.setError('photo', { message: `Photo must be smaller than ${MAX_PHOTO_MB} MB` })
      return
    }
    try {
      const dataUrl = await readPhoto(file)
      form.setValue('photo', dataUrl, { shouldValidate: true })
    } catch {
      form.setError('photo', { message: 'Please choose an image file (JPG or PNG)' })
    }
  }

  function onSubmit(values: FormValues) {
    setApplication({
      name: values.name.trim(),
      gender: values.gender as Gender,
      fatherName: values.fatherName.trim(),
      address: values.address.trim(),
      masjid: values.masjid.trim(),
      education: values.education,
      profession: values.profession,
      professionOther: values.profession === 'Other' ? values.professionOther.trim() : '',
      plan: values.plan as PlanId,
      photo: values.gender === 'Male' ? values.photo : null,
    })
    setStep(2)
  }

  async function pay() {
    if (!application) return
    setPaying(true)
    try {
      const result = await submitMembership(application)
      setMembership(result)
      setStep(3)
    } catch (err) {
      toast({
        title: 'Payment could not be completed',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setPaying(false)
    }
  }

  function startOver() {
    form.reset(EMPTY)
    setApplication(null)
    setMembership(null)
    setCardUrl(null)
    setStep(1)
  }

  const plan = application ? PLANS[application.plan] : null

  return (
    <div className='min-h-screen bg-gray-50'>
      <section className='py-12 bg-gradient-to-b from-green-50 to-gray-50'>
        <div className='container mx-auto px-4 text-center'>
          <UserPlus className='h-14 w-14 text-primary/80 mx-auto mb-4' />
          <h1 className='text-4xl md:text-5xl font-bold text-primary mb-3'>
            Become a Member
          </h1>
          <p className='max-w-2xl mx-auto text-lg text-muted-foreground'>
            Join Jamiat Ahle Hadees Hyderabad &amp; Secunderabad. Fill in your
            details, pay the membership fee and get your membership ID card.
          </p>
        </div>
      </section>

      <div className='container mx-auto px-4 pb-16 max-w-3xl'>
        {DEMO_MODE && (
          <Alert className='mb-6 border-amber-300 bg-amber-50'>
            <Info className='h-4 w-4' />
            <AlertTitle>Demo mode</AlertTitle>
            <AlertDescription>
              No payment is taken and details are not saved yet. This shows how
              membership will work once the payment gateway is connected.
            </AlertDescription>
          </Alert>
        )}

        <Steps step={step} />

        {/* STEP 1: Details */}
        {step === 1 && (
          <Card>
            <CardContent className='p-6 md:p-8'>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6' noValidate>
                  <FormField
                    control={form.control}
                    name='name'
                    rules={required('Name')}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl>
                          <Input dir='auto' autoComplete='name' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='gender'
                    rules={required('Gender')}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            value={field.value}
                            onValueChange={(v) => {
                              field.onChange(v)
                              form.clearErrors('photo')
                            }}
                            className='flex gap-6'
                          >
                            {(['Male', 'Female'] as const).map((g) => (
                              <label key={g} className='flex items-center gap-2 cursor-pointer'>
                                <RadioGroupItem value={g} /> {g}
                              </label>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='fatherName'
                    rules={required("Father's name")}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Father's Name *</FormLabel>
                        <FormControl>
                          <Input dir='auto' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='address'
                    rules={required('Address')}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address *</FormLabel>
                        <FormControl>
                          <Textarea dir='auto' rows={3} autoComplete='street-address' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='masjid'
                    rules={required('Masjid')}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Musalli of Masjid *</FormLabel>
                        <FormControl>
                          <Input dir='auto' placeholder='e.g. Masjid-e-Mohammadia, Langer House' {...field} />
                        </FormControl>
                        <FormDescription>The masjid where you usually pray.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className='grid sm:grid-cols-2 gap-6'>
                    <FormField
                      control={form.control}
                      name='education'
                      rules={required('Education')}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Education *</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder='Select education' />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {EDUCATION_OPTIONS.map((o) => (
                                <SelectItem key={o} value={o}>{o}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name='profession'
                      rules={required('Profession / skill')}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Profession / Skill *</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder='Select profession' />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className='max-h-72'>
                              {PROFESSION_OPTIONS.map((o) => (
                                <SelectItem key={o} value={o}>{o}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {profession === 'Other' && (
                    <FormField
                      control={form.control}
                      name='professionOther'
                      rules={required('Profession')}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Profession / Skill *</FormLabel>
                          <FormControl>
                            <Input dir='auto' {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Photo: men upload one; women get the hijab icon */}
                  <FormField
                    control={form.control}
                    name='photo'
                    rules={{
                      validate: (v, all) =>
                        all.gender !== 'Male' || !!v || 'Please upload a passport-size photo',
                    }}
                    render={() => (
                      <FormItem>
                        <FormLabel>Photo {gender === 'Male' && '*'}</FormLabel>
                        {gender === 'Female' ? (
                          <div className='flex items-center gap-4 p-4 rounded-lg bg-green-50'>
                            <HijabAvatar className='h-24 w-20 rounded-md' />
                            <p className='text-sm text-muted-foreground'>
                              No photo needed. This icon will be printed on your ID card.
                            </p>
                          </div>
                        ) : gender === 'Male' ? (
                          <div className='flex items-center gap-4'>
                            <div className='h-28 w-24 rounded-md border-2 border-dashed border-primary/40 bg-green-50 flex items-center justify-center overflow-hidden'>
                              {photo ? (
                                <img src={photo} alt='Your photo' className='h-full w-full object-cover' />
                              ) : (
                                <Camera className='h-8 w-8 text-primary/50' />
                              )}
                            </div>
                            <div>
                              <input
                                ref={fileInput}
                                type='file'
                                accept='image/jpeg,image/png,image/webp'
                                className='hidden'
                                onChange={(e) => {
                                  onPhotoChosen(e.target.files?.[0])
                                  e.target.value = ''
                                }}
                              />
                              <Button
                                type='button'
                                variant='outline'
                                className='rounded-full'
                                onClick={() => fileInput.current?.click()}
                              >
                                {photo ? 'Change photo' : 'Upload photo'}
                              </Button>
                              <FormDescription className='mt-2'>
                                Passport-size, face clearly visible. JPG or PNG, up to {MAX_PHOTO_MB} MB.
                              </FormDescription>
                            </div>
                          </div>
                        ) : (
                          <p className='text-sm text-muted-foreground'>Select your gender first.</p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='plan'
                    rules={required('Membership plan')}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Membership Plan *</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select monthly or yearly' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.values(PLANS).map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.label}: {formatINR(p.amount)} / {p.id === 'monthly' ? 'month' : 'year'}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>Renews automatically each period. You can cancel any time.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type='submit' size='lg' className='w-full rounded-full'>
                    Continue to Payment
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}

        {/* STEP 2: Review & pay */}
        {step === 2 && application && plan && (
          <Card>
            <CardContent className='p-6 md:p-8 space-y-6'>
              <h2 className='text-2xl font-semibold text-primary'>Review &amp; Pay</h2>
              <dl className='grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm'>
                {[
                  ['Name', application.name],
                  ['Gender', application.gender],
                  ["Father's Name", application.fatherName],
                  ['Masjid', application.masjid],
                  ['Education', application.education],
                  ['Profession', application.professionOther || application.profession],
                  ['Address', application.address],
                ].map(([label, value]) => (
                  <div key={label} className={label === 'Address' ? 'sm:col-span-2' : ''}>
                    <dt className='text-muted-foreground'>{label}</dt>
                    <dd dir='auto' className='font-medium whitespace-pre-line'>{value}</dd>
                  </div>
                ))}
              </dl>

              <div className='rounded-lg bg-green-50 p-4 flex items-center justify-between'>
                <div>
                  <p className='font-semibold'>{plan.label} membership</p>
                  <p className='text-sm text-muted-foreground'>
                    Renews every {plan.months === 1 ? 'month' : `${plan.months} months`}
                  </p>
                </div>
                <p className='text-2xl font-bold text-primary'>{formatINR(plan.amount)}</p>
              </div>

              <div className='flex flex-col-reverse sm:flex-row gap-3'>
                <Button
                  variant='outline'
                  className='rounded-full'
                  onClick={() => setStep(1)}
                  disabled={paying}
                >
                  <ArrowLeft className='h-4 w-4 mr-2' /> Edit details
                </Button>
                <Button className='rounded-full flex-1' size='lg' onClick={pay} disabled={paying}>
                  {paying ? (
                    <><Loader2 className='h-4 w-4 mr-2 animate-spin' /> Processing payment…</>
                  ) : (
                    <><CreditCard className='h-4 w-4 mr-2' /> Pay {formatINR(plan.amount)}{DEMO_MODE && ' (Demo)'}</>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 3: Granted + ID card */}
        {step === 3 && membership && (
          <Card>
            <CardContent className='p-6 md:p-8 text-center space-y-6'>
              <BadgeCheck className='h-16 w-16 text-primary mx-auto' />
              <div>
                <h2 className='text-2xl md:text-3xl font-bold text-primary'>Membership Granted</h2>
                <p className='text-muted-foreground mt-2'>
                  Your membership ID is <span className='font-semibold text-foreground'>{membership.id}</span>,
                  valid till {formatDate(membership.validUntil)}.
                </p>
              </div>

              <div className='flex justify-center'>
                {cardUrl ? (
                  <img
                    src={cardUrl}
                    alt={`Membership card ${membership.id}`}
                    className='w-full max-w-md rounded-xl shadow-lg border'
                  />
                ) : (
                  <div className='w-full max-w-md aspect-[1012/638] rounded-xl bg-gray-100 flex items-center justify-center'>
                    <Loader2 className='h-8 w-8 animate-spin text-primary' />
                  </div>
                )}
              </div>

              <div className='flex flex-col sm:flex-row justify-center gap-3'>
                <Button
                  className='rounded-full'
                  disabled={!cardUrl}
                  onClick={() => cardUrl && downloadPng(cardUrl, `${membership.id}.png`)}
                >
                  <Download className='h-4 w-4 mr-2' /> Download Image
                </Button>
                <Button
                  variant='outline'
                  className='rounded-full'
                  disabled={!cardUrl}
                  onClick={() => {
                    if (cardUrl && !printCard(cardUrl, membership.id)) {
                      toast({ title: 'Please allow pop-ups to print or save as PDF' })
                    }
                  }}
                >
                  <Printer className='h-4 w-4 mr-2' /> Print / Save as PDF
                </Button>
              </div>

              <p className='text-xs text-muted-foreground'>
                Payment reference: {membership.paymentRef}
              </p>

              {DEMO_MODE && (
                <Button variant='link' onClick={startOver}>
                  Try the demo again
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
