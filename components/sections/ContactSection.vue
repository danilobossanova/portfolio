<script setup lang="ts">
import { Check, Copy } from 'lucide-vue-next'
import { useI18n } from '#imports'
import SectionHeader from '~/components/common/SectionHeader.vue'
import type { SocialLink } from '@core/domain/entities/SiteProfile'

/**
 * `hideHeader` is set by /contato, where the page already provides the H1 —
 * without it the visitor would read two stacked headings saying the same thing.
 */
defineProps<{ hideHeader?: boolean }>()

const { t } = useI18n()
const { data: profile } = useSiteProfile()
const { toneAt, SOFT_TONE } = useAccent()

const ICON_BY_KIND: Record<SocialLink['kind'], string> = {
  email: 'Mail',
  linkedin: 'Linkedin',
  github: 'Github',
  twitter: 'Twitter',
  website: 'Globe',
}

/** Human-readable form of a link target: no scheme, no mailto, no trailing slash. */
const displayHref = (href: string) =>
  href
    .replace(/^mailto:/, '')
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')

const socials = computed(() => profile.value?.social ?? [])
const emailAddress = computed(() => {
  const entry = socials.value.find((link) => link.kind === 'email')
  return entry ? displayHref(entry.href) : ''
})

/* Copy-to-clipboard for the address. */
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined
const copyEmail = async () => {
  if (!emailAddress.value) return
  try {
    await navigator.clipboard.writeText(emailAddress.value)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied.value = false), 2000)
  } catch {
    copied.value = false
  }
}
onBeforeUnmount(() => clearTimeout(copyTimer))

/*
 * The form hands off to the visitor's mail client. There is no server to post
 * to yet, and a form that silently swallows messages is worse than none — when
 * the CMS exposes an endpoint this submit handler is the only thing to change.
 */
const form = reactive({ name: '', email: '', phone: '', subject: '', message: '' })
const error = ref('')

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const submit = () => {
  error.value = ''
  if (!form.name.trim() || !EMAIL_RE.test(form.email.trim()) || !form.message.trim()) {
    error.value = t('sections.contact.validationError')
    return
  }
  if (!emailAddress.value) return

  const subject = form.subject.trim() || t('sections.contact.defaultSubject')
  const bodyLines = [
    form.message.trim(),
    '',
    '—',
    `${t('sections.contact.name')}: ${form.name.trim()}`,
    `${t('sections.contact.email')}: ${form.email.trim()}`,
    ...(form.phone.trim() ? [`${t('sections.contact.phone')}: ${form.phone.trim()}`] : []),
  ]

  /*
   * O endereço vem do CMS. Se alguém cadastrar `contato@dominio?cc=outro@x`,
   * o `?` dele se junta à query que montamos aqui e o cliente de email
   * honra o `cc` — a mensagem do visitante sai com cópia para terceiro.
   * Cortar na primeira `?` fecha isso; assunto e corpo já vão escapados.
   */
  const destinatario = emailAddress.value.split('?')[0]

  window.location.href =
    `mailto:${encodeURIComponent(destinatario)}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(bodyLines.join('\n'))}`
}

const fieldClass =
  'w-full rounded-xl border border-outline-subtle bg-surface-card px-5 py-3.5 font-body text-[15px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary'
</script>

<template>
  <section id="contato" class="bg-surface-subtle border-y border-outline-subtle py-20 lg:py-24">
    <div class="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col gap-14">
      <SectionHeader
        v-if="!hideHeader"
        :eyebrow="t('sections.contact.eyebrow')"
        :title="t('sections.contact.title')"
        :description="profile?.contactIntro"
      />

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <!-- Direct channels -->
        <div class="lg:col-span-5 flex flex-col gap-8">
          <div
            v-for="(link, index) in socials"
            :key="link.kind"
            class="flex items-center justify-between gap-4"
          >
            <a
              :href="link.href"
              :target="link.kind === 'email' ? undefined : '_blank'"
              :rel="link.kind === 'email' ? undefined : 'noopener noreferrer'"
              class="group flex items-center gap-5 min-w-0"
            >
              <span
                class="w-16 h-16 rounded-full flex items-center justify-center shrink-0"
                :class="SOFT_TONE[toneAt(index)]"
              >
                <component
                  :is="useIcon(ICON_BY_KIND[link.kind])"
                  class="w-6 h-6"
                  aria-hidden="true"
                />
              </span>
              <span class="flex flex-col gap-0.5 min-w-0">
                <span
                  class="font-headline text-[22px] font-semibold text-on-surface group-hover:text-primary transition-colors"
                >
                  {{ link.label }}
                </span>
                <span class="font-body text-[15px] text-on-surface-muted truncate">
                  {{ displayHref(link.href) }}
                </span>
              </span>
            </a>

            <button
              v-if="link.kind === 'email'"
              type="button"
              class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface border border-outline-subtle text-on-surface-muted hover:text-primary hover:border-primary transition-colors shrink-0"
              :aria-label="copied ? t('sections.contact.copied') : t('sections.contact.copyEmail')"
              :title="copied ? t('sections.contact.copied') : t('sections.contact.copyEmail')"
              @click="copyEmail"
            >
              <Check v-if="copied" class="w-4 h-4 text-secondary" aria-hidden="true" />
              <Copy v-else class="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <!-- Message form -->
        <div class="lg:col-span-7 flex flex-col gap-4">
          <h3 class="sr-only">{{ t('sections.contact.formTitle') }}</h3>

          <form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate @submit.prevent="submit">
            <div>
              <label for="contact-name" class="sr-only">{{ t('sections.contact.name') }}</label>
              <input
                id="contact-name"
                v-model="form.name"
                type="text"
                name="name"
                autocomplete="name"
                :placeholder="t('sections.contact.name')"
                :class="fieldClass"
              />
            </div>
            <div>
              <label for="contact-email" class="sr-only">{{ t('sections.contact.email') }}</label>
              <input
                id="contact-email"
                v-model="form.email"
                type="email"
                name="email"
                autocomplete="email"
                :placeholder="t('sections.contact.email')"
                :class="fieldClass"
              />
            </div>
            <div>
              <label for="contact-phone" class="sr-only">{{ t('sections.contact.phone') }}</label>
              <input
                id="contact-phone"
                v-model="form.phone"
                type="tel"
                name="phone"
                autocomplete="tel"
                :placeholder="t('sections.contact.phone')"
                :class="fieldClass"
              />
            </div>
            <div>
              <label for="contact-subject" class="sr-only">{{
                t('sections.contact.subject')
              }}</label>
              <input
                id="contact-subject"
                v-model="form.subject"
                type="text"
                name="subject"
                :placeholder="t('sections.contact.subject')"
                :class="fieldClass"
              />
            </div>
            <div class="sm:col-span-2">
              <label for="contact-message" class="sr-only">{{
                t('sections.contact.message')
              }}</label>
              <textarea
                id="contact-message"
                v-model="form.message"
                name="message"
                rows="5"
                :placeholder="t('sections.contact.message')"
                :class="fieldClass"
              />
            </div>

            <p
              v-if="error"
              role="alert"
              class="sm:col-span-2 font-body text-[14px] font-medium text-primary"
            >
              {{ error }}
            </p>

            <div class="sm:col-span-2 flex flex-col gap-3 pt-2">
              <button
                type="submit"
                class="self-start inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-primary text-on-primary font-headline text-[15px] font-semibold whitespace-nowrap shrink-0 hover:bg-on-primary-soft transition-colors duration-150"
              >
                {{ t('sections.contact.submit') }}
              </button>
              <p class="font-body text-[13px] text-on-surface-muted text-pretty">
                {{ t('sections.contact.mailtoNotice') }}
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>
