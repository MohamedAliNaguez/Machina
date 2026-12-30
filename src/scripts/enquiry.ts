import { l, scriptLocale } from '../lib/localize';
import { validateEnquiry } from '../lib/enquiry-validation';
import { parseInternationalPhone } from '../lib/phone';
import { siloCapacityGroups, siloCapacityLabel } from '../data/silo-capacity-groups';
function requestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
export function initEnquiryForm() {
  const form = document.querySelector<HTMLFormElement>('[data-enquiry-form]');
  if (!form) return;
  const locale = scriptLocale(form.dataset.locale);
  const tr = locale === 'tr';
  const emailDelivery = form.dataset.delivery === 'formspree';
  const status = form.querySelector<HTMLElement>('[data-form-status]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = form.querySelector<HTMLElement>('[data-submit-label]')!;
  const initialLabel = label.textContent!;
  let key = requestId();
  let previousPayload = '';
  let busy = false;
  const params = new URLSearchParams(location.search);
  const guides: { guideId: string; family: string; title: string }[] = JSON.parse(
    form.dataset.guideOptions || '[]',
  );
  const guide = guides.find(
    (g) => g.guideId === (params.get('guide') || form.dataset.defaultGuide),
  );
  const context = form.querySelector<HTMLElement>('[data-guide-context]');
  if (guide?.title && context) {
    context.hidden = false;
    context.textContent =
      l(
        locale,
        'İlgili rehber: ',
        'Related guide: ',
        'Guide associé\u00a0: ',
        'Guía relacionada: ',
      ) + guide.title;
  }

  const selected = params.get('product') || params.get('machine');
  const select = form.elements.namedItem('machineId') as HTMLSelectElement;
  if (selected && [...select.options].some((o) => o.value === selected)) select.value = selected;
  // A guide without a translated title still tells the visitor which family it covers.
  const family = params.get('family') || (guide && !guide.title ? guide.family : null);
  const capacityGroup = family === 'silos' ? params.get('siloCapacity') : null;
  const siloCapacity = siloCapacityGroups.find(
    ({ id }) => select.value === `silos-${id}` || id === capacityGroup,
  );
  const familyOption = [...select.options].find((item) => item.dataset.family === family);
  const familyId = familyOption?.dataset.family;
  if (!selected && family && !guide?.title) {
    const familyName = familyOption?.closest('optgroup')?.label;
    if (familyName && context) {
      context.hidden = false;
      context.textContent =
        l(
          locale,
          'Ürün grubu: ',
          'Product family: ',
          'Famille d’équipements\u00a0: ',
          'Familia de equipos: ',
        ) + familyName;
    }
  }
  if (location.hash === '#sales-enquiry' && (select.value || familyId || guide)) {
    // Until the page has loaded, the browser can still jump to the address fragment and clear the focus.
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', () => resolve(), { once: true });
    });
    void Promise.all([loaded, document.fonts.ready]).then(() =>
      requestAnimationFrame(() => {
        const heading = form.querySelector<HTMLElement>('[data-enquiry-heading]');
        if (form.contains(document.activeElement) && document.activeElement !== heading) return;
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
      }),
    );
  }
  const textarea = form.elements.namedItem('message') as HTMLTextAreaElement;
  if (siloCapacity && !textarea.value) {
    const capacity = siloCapacityLabel(siloCapacity.capacities, tr ? 'tr' : 'en').replaceAll(
      ',',
      locale === 'es' ? '' : locale === 'fr' ? '\u202f' : ',',
    );
    textarea.value = l(
      locale,
      `${capacity} çimento silosu kapasite grubu için teklif almak istiyorum.`,
      `I'd like a quote for the ${capacity} cement silo capacity group.`,
      `Je souhaite un devis pour un silo à ciment dans la gamme ${capacity}.`,
      `Deseo una cotización para un silo de cemento del grupo de capacidad ${capacity}.`,
    );
  }
  const phoneInput = form.elements.namedItem('phone') as HTMLInputElement;
  const phoneCountry = form.elements.namedItem('phoneCountry') as HTMLSelectElement;
  phoneInput.addEventListener('change', () => {
    if (!/^(\+|00)/.test(phoneInput.value.trim())) return;
    const phone = parseInternationalPhone(phoneInput.value, phoneCountry.value);
    if (phone?.country) {
      phoneCountry.value = phone.country;
      phoneInput.value = phone.nationalNumber;
    }
  });
  textarea.addEventListener('input', () => {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.max(130, textarea.scrollHeight)}px`;
  });
  if (form.dataset.sitekey) {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => {
      const turnstile = (
        window as unknown as { turnstile: { render: (selector: string, options: object) => void } }
      ).turnstile;
      turnstile.render('#turnstile-widget', {
        sitekey: form.dataset.sitekey,
        language: locale,
      });
    };
    script.onerror = () => {
      status.textContent = l(
        locale,
        'Güvenlik kontrolü yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.',
        'The security check could not load. Check your connection and reload.',
        'Le contrôle de sécurité n’a pas pu se charger. Vérifiez votre connexion et rechargez la page.',
        'No se pudo cargar el control de seguridad. Compruebe su conexión y vuelva a cargar la página.',
      );

      status.className = 'form-status error';
      if (form.dataset.sitekey) {
        const widget = (window as unknown as { turnstile?: { reset: () => void } }).turnstile;
        widget?.reset();
      }
    };
    document.head.append(script);
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.dataset.staticHosting === 'true' && !emailDelivery) return;
    if (busy) return;
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return;
    const validation = validateEnquiry(data);
    for (const name of ['name', 'email', 'phone', 'message']) {
      const field = form.elements.namedItem(name) as HTMLInputElement;
      field.removeAttribute('aria-invalid');
      form.querySelector(`#${name}-error`)!.textContent = '';
    }
    if (!validation.ok) {
      for (const [name, code] of Object.entries(validation.errors)) {
        const field = form.elements.namedItem(name) as HTMLInputElement | null;
        const error = form.querySelector(`#${name}-error`);
        if (field && error) {
          field.setAttribute('aria-invalid', 'true');
          error.textContent = {
            required: l(
              locale,
              'Bu alanı doldurun.',
              'Please complete this field.',
              'Renseignez ce champ.',
              'Complete este campo.',
            ),
            contact: l(
              locale,
              'Geçerli bir e-posta veya telefon girin.',
              'Enter a valid email address or phone number.',
              'Saisissez une adresse e-mail ou un numéro de téléphone valide.',
              'Escriba un correo electrónico o un número de teléfono válido.',
            ),
            invalid: l(
              locale,
              'Bilgiyi kontrol edin.',
              'Check this value.',
              'Vérifiez cette information.',
              'Revise este dato.',
            ),
            length: l(
              locale,
              '10–4.000 karakter girin.',
              'Enter 10–4,000 characters.',
              'Saisissez entre 10 et 4 000 caractères.',
              'Escriba entre 10 y 4000 caracteres.',
            ),
          }[code];
        }
      }
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      status.textContent = l(
        locale,
        'Lütfen işaretli alanları kontrol edin.',
        'Please check the highlighted fields.',
        'Vérifiez les champs signalés.',
        'Revise los campos señalados.',
      );
      status.className = 'form-status error';
      return;
    }
    const payloadSignature = JSON.stringify(validation.value);
    if (previousPayload && previousPayload !== payloadSignature) key = requestId();
    previousPayload = payloadSignature;
    busy = true;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    label.textContent = l(locale, 'Gönderiliyor…', 'Sending…', 'Envoi en cours…', 'Enviando…');
    status.textContent = '';
    status.className = 'form-status';
    try {
      const option = select.selectedOptions[0];
      const productName = select.value ? option.textContent?.trim() || select.value : '';
      const payload = emailDelivery
        ? {
            ...validation.value,
            ...(validation.value.email ? { email: validation.value.email } : { email: undefined }),
            product:
              productName ||
              l(
                locale,
                'Genel bilgi talebi',
                'General enquiry',
                'Demande générale',
                'Consulta general',
              ),
            _subject: `TECHNICSAN · ${productName || l(locale, 'Satış talebi', 'Sales enquiry', 'Demande commerciale', 'Consulta comercial')}`,
            page: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href,
            reference: key,
            ...(guide ? { guide: guide.guideId, product_family: guide.family } : {}),
            ...(!guide && familyId ? { product_family: familyId } : {}),
          }
        : data;
      const response = await fetch(form.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(emailDelivery ? {} : { 'Idempotency-Key': key }),
        },
        body: JSON.stringify(payload),
        credentials: emailDelivery ? 'omit' : 'same-origin',
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || (emailDelivery && result.ok !== true))
        throw new Error(
          response.status === 429
            ? 'rate'
            : response.status === 503
              ? 'unavailable'
              : result.error === 'challenge'
                ? 'challenge'
                : 'failed',
        );
      status.textContent = result.preview
        ? l(
            locale,
            'Örnek talebiniz yerel önizlemeye kaydedildi. Satış e-postası gönderilmedi.',
            'Your sample enquiry was saved to the local preview. No sales email was sent.',
            'Votre demande de test a été enregistrée dans l’aperçu local. Aucun e-mail commercial n’a été envoyé.',
            'Su consulta de prueba se guardó en la vista previa local. No se envió ningún correo.',
          )
        : l(
            locale,
            'Talebiniz kaydedildi. Satış ekibi sizinle iletişime geçecektir.',
            'Your enquiry has been received. Sales will contact you.',
            'Votre demande a bien été reçue. Notre service commercial vous contactera.',
            'Hemos recibido su consulta. Nuestro equipo de ventas se pondrá en contacto con usted.',
          );
      status.className = 'form-status success';
      window.dispatchEvent(
        new CustomEvent('enquiry:accepted', {
          detail: {
            language: data.language,
            machineId: data.machineId || null,
            preview: !!result.preview,
            guideId: guide?.guideId,
            family: guide?.family,
          },
        }),
      );
      form.reset();
      if (form.dataset.sitekey)
        (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
      previousPayload = '';
      key = requestId();
    } catch (error) {
      if (form.dataset.sitekey)
        (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
      const code = error instanceof Error ? error.message : 'failed';
      const errors = {
        rate: l(
          locale,
          'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.',
          'Too many attempts. Please try again in a few minutes.',
          'Trop de tentatives. Réessayez dans quelques minutes.',
          'Demasiados intentos. Vuelva a intentarlo en unos minutos.',
        ),
        challenge: l(
          locale,
          'Güvenlik kontrolünü tamamlayıp tekrar deneyin.',
          'Complete the security check and try again.',
          'Terminez le contrôle de sécurité, puis réessayez.',
          'Complete el control de seguridad y vuelva a intentarlo.',
        ),
        unavailable: l(
          locale,
          'Talep hizmetine şu anda ulaşılamıyor. Bilgileriniz formda korunuyor; yeniden deneyin.',
          'The enquiry service is unavailable. Your information is preserved; please retry.',
          'Le service est indisponible. Vos informations restent dans le formulaire. Vous pouvez réessayer.',
          'El servicio de consultas no está disponible. Sus datos siguen en el formulario; vuelva a intentarlo.',
        ),
      };
      status.textContent =
        code === 'rate' || code === 'challenge' || code === 'unavailable'
          ? errors[code]
          : l(
              locale,
              'Gönderim doğrulanamadı. Bilgileriniz korunuyor; tekrar deneyebilirsiniz.',
              'Submission could not be confirmed. Your information is preserved; you can retry.',
              'L’envoi n’a pas pu être confirmé. Vos informations restent dans le formulaire. Vous pouvez réessayer.',
              'No se pudo confirmar el envío. Sus datos siguen en el formulario; puede volver a intentarlo.',
            );
      status.className = 'form-status error';
    } finally {
      busy = false;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      label.textContent = initialLabel;
    }
  });
}
