import {
  buildRfq,
  estimatePayload,
  estimateUnloading,
  estimateFleet,
  type FleetInputs,
  type PayloadInputs,
} from '../lib/procurement';
import { numberFormat, scriptLocale } from '../lib/localize';
function download(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function initProcurementTools() {
  document.querySelectorAll<HTMLElement>('[data-buyer-tool]').forEach((root) => {
    const tr = root.dataset.locale === 'tr';
    const locale = scriptLocale(root.dataset.locale);
    const fr = locale === 'fr';
    const es = locale === 'es';
    const number = numberFormat(locale, { maximumFractionDigits: 2 });
    const euros = (value: number, yearly = false) =>
      fr
        ? `${number(value)}\u00a0€${yearly ? '/an' : ''}`
        : es
          ? `${number(value)}\u00a0€${yearly ? '/año' : ''}`
          : `€${number(value)}${yearly ? '/year' : ''}`;
    const kind = root.dataset.buyerTool;
    if (kind === 'payload' || kind === 'unloading' || kind === 'fleet') {
      const form = root.querySelector<HTMLFormElement>('[data-calculator]')!;
      const result = root.querySelector<HTMLElement>('[data-result]')!;
      form.addEventListener('submit', (e) => e.preventDefault());
      const update = () => {
        const inputs = Array.from(form.querySelectorAll<HTMLInputElement>('input'));
        inputs.forEach((input) => input.removeAttribute('aria-invalid'));
        if (inputs.some((input) => input.value.trim() === '')) {
          result.textContent = tr
            ? 'Hesaplamak için tüm değerleri girin.'
            : fr
              ? 'Saisissez toutes les valeurs pour lancer le calcul.'
              : es
                ? 'Introduzca todos los valores para calcular.'
                : 'Enter all values to calculate.';
          return;
        }
        const values = Object.fromEntries(inputs.map((input) => [input.name, input.valueAsNumber]));
        const invalid = inputs.filter(
          (input) => !input.validity.valid || !Number.isFinite(input.valueAsNumber),
        );
        invalid.forEach((input) => input.setAttribute('aria-invalid', 'true'));
        if (invalid.length) {
          result.textContent = tr
            ? 'Değerleri kontrol edin; sıfır, negatif veya geçersiz değerler hesaplanamaz.'
            : fr
              ? 'Vérifiez les valeurs : une valeur nulle, négative ou non valide ne permet pas le calcul.'
              : es
                ? 'Revise los valores: no se puede calcular con valores nulos, negativos o no válidos.'
                : 'Check the values; zero, negative or invalid values cannot be calculated.';
          return;
        }
        if (kind === 'fleet') {
          const value = estimateFleet(values as unknown as FleetInputs);
          result.replaceChildren();
          if (!value) {
            result.textContent = tr
              ? 'Değerleri kontrol edin. Hedef süre mevcut süreden büyük olamaz.'
              : fr
                ? 'Vérifiez les valeurs. L’immobilisation visée ne peut pas dépasser l’immobilisation actuelle.'
                : es
                  ? 'Revise los valores. El tiempo objetivo no puede superar el tiempo actual.'
                  : 'Check the values. Target turnaround cannot exceed current turnaround.';
            return;
          }
          const title = document.createElement('span');
          title.textContent = tr
            ? 'Yıllık serbest kalan araç zamanı'
            : fr
              ? 'Temps libéré par an pour la flotte'
              : es
                ? 'Tiempo de vehículo liberado al año'
                : 'Annual vehicle time released';
          const hours = document.createElement('strong');
          hours.textContent = number(value.hours) + (fr || es ? '\u00a0h' : ' h');
          result.append(title, hours);
          const lines = [
            [
              tr
                ? 'Zamana bağlı ekonomik değer'
                : fr
                  ? 'Valeur économique liée au temps'
                  : es
                    ? 'Valor económico ligado al tiempo'
                    : 'Time-related economic value',
              euros(value.timeValue, true),
            ],
            [
              tr
                ? 'Varsayılan geri kazanılabilir yıllık fayda'
                : fr
                  ? 'Gain annuel récupérable supposé'
                  : es
                    ? 'Beneficio anual recuperable supuesto'
                    : 'Assumed recoverable annual benefit',
              euros(value.annualBenefit, true),
            ],
            [
              tr
                ? 'Toplam ek filo yatırımı'
                : fr
                  ? 'Investissement supplémentaire total'
                  : es
                    ? 'Inversión adicional total para la flota'
                    : 'Total additional fleet investment',
              euros(value.totalInvestment),
            ],
            [
              tr
                ? 'Basit geri ödeme'
                : fr
                  ? 'Retour sur investissement simple'
                  : es
                    ? 'Recuperación simple de la inversión'
                    : 'Simple payback',
              value.payback === undefined
                ? tr
                  ? 'Yıllık fayda sıfır; hesaplanamaz'
                  : fr
                    ? 'Gain annuel nul : calcul impossible'
                    : es
                      ? 'Beneficio anual nulo; no se puede calcular'
                      : 'No positive annual benefit; not calculable'
                : number(value.payback) +
                  (tr ? ' ay' : fr ? '\u00a0mois' : es ? '\u00a0meses' : ' months'),
            ],
          ];
          lines.forEach(([label, amount]) => {
            const p = document.createElement('p');
            p.textContent = label + (fr ? '\u00a0: ' : ': ') + amount;
            result.append(p);
          });
        } else if (kind === 'payload') {
          const value = estimatePayload(values as unknown as PayloadInputs);
          if (!value) {
            result.textContent = tr
              ? 'Katar sınırı, çekici ve römork çalışma darası toplamından büyük olmalıdır.'
              : fr
                ? 'La limite de poids de l’ensemble doit dépasser les tares cumulées du tracteur et de la semi-remorque.'
                : es
                  ? 'El límite de peso del conjunto debe superar la suma de las taras de la cabeza tractora y del semirremolque.'
                  : 'The combination limit must exceed the combined tractor and trailer operating tare.';
            return;
          }
          result.replaceChildren();
          const label = document.createElement('span');
          label.textContent = tr
            ? 'Ön değerlendirme tavanı'
            : fr
              ? 'Charge maximale estimée'
              : es
                ? 'Carga máxima estimada'
                : 'Screening ceiling';
          const total = document.createElement('strong');
          total.textContent = number(value.ceiling) + ' t';
          const details = document.createElement('p');
          details.textContent =
            (tr
              ? 'Hacme göre: '
              : fr
                ? 'Selon le volume\u00a0: '
                : es
                  ? 'Por volumen: '
                  : 'By volume: ') +
            number(value.volumeMass) +
            ' t · ' +
            (tr
              ? 'Brüt ağırlığa göre: '
              : fr
                ? 'Selon le poids total\u00a0: '
                : es
                  ? 'Por peso bruto: '
                  : 'By gross weight: ') +
            number(value.weightMass) +
            ' t';
          const limit = document.createElement('p');
          limit.textContent = tr
            ? 'Küçük tahmin gösterilir. Aks ve diğer sınırlar sonucu daha da düşürebilir.'
            : fr
              ? 'Le résultat retient la plus faible des deux estimations. Les charges à l’essieu et d’autres limites peuvent encore la réduire.'
              : es
                ? 'Se muestra la estimación más baja. Los límites por eje y otros límites pueden reducirla aún más.'
                : 'The smaller estimate is shown. Axle and other limits may reduce it further.';
          result.append(label, total, details, limit);
        } else {
          const minutes = estimateUnloading(values.payload, values.rate, values.handling);
          result.textContent =
            minutes === undefined
              ? tr
                ? 'Girilen değerleri kontrol edin.'
                : fr
                  ? 'Vérifiez les valeurs saisies.'
                  : es
                    ? 'Revise los valores introducidos.'
                    : 'Check the input values.'
              : (tr
                  ? 'Varsayımsal toplam süre: '
                  : fr
                    ? 'Temps d’immobilisation total estimé\u00a0: '
                    : es
                      ? 'Tiempo total estimado: '
                      : 'Assumed total time: ') +
                number(minutes) +
                (fr || es ? '\u00a0min' : ' min');
        }
      };
      form.addEventListener('input', update);
      root.querySelector('[data-example]')?.addEventListener('click', () => {
        const values =
          kind === 'fleet'
            ? {
                vehicles: 5,
                deliveries: 300,
                current: 75,
                target: 45,
                hourly: 35,
                recoverable: 50,
                investment: 4000,
              }
            : kind === 'payload'
              ? { volume: 35, density: 1.2, fill: 90, tractor: 8, trailer: 6.5, gross: 40 }
              : root.closest('[data-guide-id]')?.getAttribute('data-guide-id') ===
                  'guide-cement-bulker-unloading'
                ? { payload: 25, rate: 40, handling: 15 }
                : { payload: 25.5, rate: 30, handling: 10 };
        Object.entries(values).forEach(([key, value]) => {
          (form.elements.namedItem(key) as HTMLInputElement).value = String(value);
        });
        update();
      });
    }
    if (kind === 'components') {
      const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-part]'));
      buttons.forEach((button) =>
        button.addEventListener('click', () => {
          buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
          root
            .querySelectorAll<HTMLElement>('[data-part-description]')
            .forEach((p) => (p.hidden = p.dataset.partDescription !== button.dataset.part));
          root
            .querySelectorAll('[data-map-part]')
            .forEach((p) =>
              p.classList.toggle(
                'part-active',
                p.getAttribute('data-map-part') === button.dataset.part,
              ),
            );
        }),
      );
    }
    if (kind === 'comparison') {
      const selects = Array.from(root.querySelectorAll<HTMLSelectElement>('[data-coverage]'));
      const summary = root.querySelector<HTMLElement>('[data-coverage-summary]')!;
      const describe = () =>
        ['A', 'B']
          .map((option) => {
            const group = selects.filter((s) => s.dataset.coverage === option);
            return (
              (tr ? 'Seçenek ' : fr ? 'Offre ' : es ? 'Opción ' : 'Option ') +
              option +
              ': ' +
              group.filter((s) => s.value === 'confirmed').length +
              '/' +
              group.length +
              (tr
                ? ' kapsam kalemi açıkça dahil.'
                : fr
                  ? ' éléments explicitement inclus.'
                  : es
                    ? ' elementos incluidos expresamente.'
                    : ' scope items explicitly included.')
            );
          })
          .join(' ');
      const update = () => (summary.textContent = describe());
      selects.forEach((s) => s.addEventListener('change', update));
      update();
      root.querySelector('[data-download-comparison]')?.addEventListener('click', () => {
        const rows = Array.from(root.querySelectorAll('tbody tr')).map((row) =>
          Array.from(row.querySelectorAll('th,td'))
            .map(
              (cell) =>
                cell.querySelector('select')?.selectedOptions[0].textContent ||
                cell.textContent?.trim(),
            )
            .join(' | '),
        );
        download(
          [
            tr
              ? 'TEKLİF KAPSAMI — SEÇENEK A | SEÇENEK B'
              : fr
                ? 'CONTENU DES DEVIS — OFFRE A | OFFRE B'
                : es
                  ? 'CONTENIDO DE LAS COTIZACIONES — OPCIÓN A | OPCIÓN B'
                  : 'QUOTATION COVERAGE — OPTION A | OPTION B',
            ...rows,
            describe(),
            tr
              ? 'Kalite veya uygunluk puanı değildir.'
              : fr
                ? 'Ce résultat ne note ni la qualité ni la conformité.'
                : es
                  ? 'Este resultado no puntúa la calidad ni la conformidad.'
                  : 'This is not a quality or compliance score.',
          ].join('\n'),
          fr
            ? 'technicsan-comparaison-devis.txt'
            : es
              ? 'technicsan-comparacion-cotizaciones.txt'
              : 'technicsan-quotation-worksheet.txt',
        );
      });
    }
    if (kind === 'rfq') {
      const inputs = Array.from(root.querySelectorAll<HTMLInputElement>('[data-rfq-field]'));
      const preview = root.querySelector<HTMLElement>('[data-rfq-preview]')!;
      const brief = () =>
        buildRfq(Object.fromEntries(inputs.map((i) => [i.dataset.rfqField!, i.value])), locale);
      const update = () => (preview.textContent = brief());
      inputs.forEach((i) => i.addEventListener('input', update));
      update();
      root
        .querySelector('[data-download-rfq]')
        ?.addEventListener('click', () =>
          download(
            brief(),
            fr
              ? 'technicsan-demande-devis-citerne-ciment.txt'
              : es
                ? 'technicsan-solicitud-cotizacion-cisterna-cemento.txt'
                : 'technicsan-cement-bulker-rfq.txt',
          ),
        );
      root.querySelector('[data-use-brief]')?.addEventListener('click', () => {
        const message = root.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
        if (!message) return;
        // Existing free-text enquiry edits must survive until the visitor explicitly replaces them.
        if (message.value.trim() && message.value !== message.dataset.generatedBrief) {
          root.querySelector<HTMLElement>('[data-rfq-status]')!.textContent = tr
            ? 'Satış mesajınızda değişiklik var. Özeti indirip mesajla birleştirin veya mesaj alanını temizleyerek yeniden aktarın.'
            : fr
              ? 'Votre message a été modifié. Téléchargez le récapitulatif et ajoutez-le à votre message, ou videz le message avant de le transférer à nouveau.'
              : es
                ? 'Ha modificado su mensaje. Descargue el resumen y añádalo al mensaje, o borre el mensaje antes de volver a transferirlo.'
                : 'Your sales message has edits. Download the brief and combine it with your message, or clear the message before transferring again.';
          message.focus();
          return;
        }
        message.value = brief();
        message.dataset.generatedBrief = message.value;
        message.dispatchEvent(new Event('input', { bubbles: true }));
        root.querySelector<HTMLElement>('[data-rfq-status]')!.textContent = tr
          ? 'Özet mesaja aktarıldı. İletişim bilgilerinizi tamamlayın ve göndermeden önce inceleyin.'
          : fr
            ? 'Récapitulatif ajouté au message. Complétez vos coordonnées et relisez-le avant l’envoi.'
            : es
              ? 'Resumen añadido al mensaje. Complete sus datos de contacto y revíselo antes de enviarlo.'
              : 'Brief added to the message. Complete your contact details and review before sending.';
        message.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'center',
        });
        message.focus({ preventScroll: true });
      });
    }
  });
}
