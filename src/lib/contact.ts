import { l } from './i18n';
import type { EnquiryLocale, Settings } from './types';

export interface ContactProduct {
  name: string;
  url: string;
}

export function directContactLinks(
  settings: Settings,
  locale: EnquiryLocale,
  product?: ContactProduct,
) {
  const message = product
    ? l(
        locale,
        `Merhaba, ${product.name} ürünü hakkında bilgi almak istiyorum.\n${product.url}`,
        `Hello, I would like information about ${product.name}.\n${product.url}`,
        `Bonjour, je souhaite des informations sur ce produit\u00a0: ${product.name}.\n${product.url}`,
        `Hola, deseo información sobre este producto: ${product.name}.\n${product.url}`,
      )
    : undefined;
  const emailQuery = product
    ? `?subject=${encodeURIComponent(`TECHNICSAN · ${product.name}`)}&body=${encodeURIComponent(message!)}`
    : '';

  return [
    ...(settings.phone
      ? [
          {
            channel: 'phone',
            label: l(locale, 'Telefon', 'Phone', 'Téléphone', 'Teléfono'),
            value: settings.phone,
            href: `tel:${settings.phone.replace(/[^+\d]/g, '')}`,
          },
        ]
      : []),
    ...(settings.email
      ? [
          {
            channel: 'email',
            label: l(locale, 'E-posta', 'Email', 'E-mail', 'Correo electrónico'),
            value: settings.email,
            href: `mailto:${settings.email}${emailQuery}`,
          },
        ]
      : []),
    ...(settings.whatsapp
      ? [
          {
            channel: 'whatsapp',
            label: l(locale, 'Mesaj', 'Messaging', 'Messagerie', 'Mensajería'),
            value: l(
              locale,
              'Mesaj gönderin',
              'Send a message',
              'Envoyer un message',
              'Enviar un mensaje',
            ),
            href:
              `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}` +
              (message ? `?text=${encodeURIComponent(message)}` : ''),
          },
        ]
      : []),
  ];
}
