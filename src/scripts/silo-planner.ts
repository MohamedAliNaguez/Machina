import { l, numberFormat, scriptLocale } from '../lib/localize';
import { planSilo, type SiloInputs } from '../lib/silo-planner';
export function initSiloPlanners() {
  document.querySelectorAll<HTMLElement>('[data-silo-planner]').forEach((root) => {
    const locale = scriptLocale(root.dataset.locale);
    const text = (tr: string, en: string, fr: string, es: string) => l(locale, tr, en, fr, es);
    const format = numberFormat(locale, { maximumFractionDigits: 2 });
    const volumeFormat = numberFormat(locale, { maximumFractionDigits: 1 });
    const form = root.querySelector<HTMLFormElement>('[data-silo-form]')!;
    const result = root.querySelector<HTMLElement>('[data-silo-result]')!;
    const fields = Array.from(form.querySelectorAll<HTMLInputElement>('input'));
    const update = () => {
      fields.forEach((input) => input.removeAttribute('aria-invalid'));
      if (fields.some((input) => !input.value.trim())) {
        result.textContent = text(
          'Hesaplamak için tüm değerleri girin.',
          'Enter all values to calculate.',
          'Saisissez toutes les valeurs pour lancer le calcul.',
          'Introduzca todos los valores para calcular.',
        );
        return;
      }
      const invalid = fields.filter(
        (input) => !input.validity.valid || !Number.isFinite(input.valueAsNumber),
      );
      invalid.forEach((input) => input.setAttribute('aria-invalid', 'true'));
      const values = Object.fromEntries(
        fields.map((input) => [input.name, input.valueAsNumber]),
      ) as unknown as SiloInputs;
      const plan = invalid.length ? undefined : planSilo(values);
      if (!plan) {
        result.textContent = text(
          'Girdileri kontrol edin. Dolum oranı %0 ile %100 arasında olmalı ve kullanılamayan malzeme payından sonra pozitif stok kalmalıdır.',
          'Check the inputs. Filling fraction must be above 0% and at most 100%; proposed volume must leave positive inventory after the unavailable-material allowance.',
          'Vérifiez les valeurs. Le taux de remplissage doit être supérieur à 0\u00a0% et ne pas dépasser 100\u00a0%. Le volume proposé doit laisser un stock positif après déduction du ciment non récupérable.',
          'Revise los datos. El nivel de llenado debe ser superior a 0\u00a0% y no pasar del 100\u00a0%. El volumen propuesto debe dejar existencias positivas después de restar el material no disponible.',
        );
        return;
      }
      result.replaceChildren();
      const label = document.createElement('span');
      label.textContent = text(
        'Ön değerlendirme nominal hacim ihtiyacı',
        'Preliminary nominal volume required',
        'Volume nominal nécessaire (estimation)',
        'Volumen nominal necesario (estimación)',
      );
      const headline = document.createElement('strong');
      headline.textContent = volumeFormat(plan.requiredVolume) + ' m³';
      result.append(label, headline);
      const metrics = [
        [
          text(
            'Günlük çimento tüketimi',
            'Daily cement consumption',
            'Consommation de ciment par jour',
            'Consumo diario de cemento',
          ),
          format(plan.daily) +
            text(
              ' t/işletme günü',
              ' t/operating day',
              '\u00a0t/jour de production',
              '\u00a0t/día de producción',
            ),
        ],
        [
          text('Güvenlik stoku', 'Safety stock', 'Stock de sécurité', 'Existencias de seguridad'),
          format(plan.safety) + ' t',
        ],
        [
          text(
            'Ön sipariş noktası',
            'Preliminary reorder point',
            'Seuil de commande (estimation)',
            'Punto de pedido (estimación)',
          ),
          format(plan.reorder) + ' t',
        ],
        [
          text(
            'Temkinli çalışma stok hedefi',
            'Conservative working inventory target',
            'Stock cible prudent',
            'Objetivo prudente de existencias',
          ),
          format(plan.target) + ' t',
        ],
        [
          text(
            'Önerilen siloda kullanılabilir stok',
            'Usable inventory in proposed silo',
            'Stock utile du silo proposé',
            'Existencias útiles del silo propuesto',
          ),
          format(plan.usable) + ' t',
        ],
        [
          text(
            'Tahmini üretim özerkliği',
            'Estimated production autonomy',
            'Autonomie de production estimée',
            'Autonomía de producción estimada',
          ),
          format(plan.autonomy) +
            text(' işletme günü', ' operating days', ' jours de production', ' días de producción'),
        ],
        [
          text(
            'Ortalama tanker teslimat ihtiyacı',
            'Average tanker delivery requirement',
            'Livraisons par citerne nécessaires en moyenne',
            'Entregas de cisterna necesarias de media',
          ),
          format(plan.deliveries) +
            text(
              ' / işletme günü',
              ' / operating day',
              ' par jour de production',
              ' por día de producción',
            ),
        ],
      ];
      const dl = document.createElement('dl');
      dl.className = 'silo-plan-metrics';
      metrics.forEach(([name, value]) => {
        const group = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = name;
        const dd = document.createElement('dd');
        dd.textContent = value;
        group.append(dt, dd);
        dl.append(group);
      });
      result.append(dl);
      const assessment = document.createElement('p');
      assessment.dataset.siloAssessment = '';
      assessment.textContent =
        plan.margin < 0
          ? text(
              'Önerilen hacim, bu varsayımlardaki çalışma stok hedefinin ',
              'The proposed volume falls short of this scenario’s working inventory target by ',
              'Dans ce scénario, il manque au volume proposé ',
              'En este escenario, al volumen propuesto le faltan ',
            ) +
            format(-plan.margin) +
            text(
              ' t altındadır.',
              ' t.',
              '\u00a0t pour atteindre le stock cible.',
              '\u00a0t para alcanzar el objetivo de existencias.',
            )
          : text(
              'Önerilen hacim, bu varsayımlardaki çalışma stok hedefinden ',
              'The proposed volume provides ',
              'Dans ce scénario, le volume proposé dépasse le stock cible de ',
              'En este escenario, el volumen propuesto supera el objetivo de existencias en ',
            ) +
            format(plan.margin) +
            text(
              ' t fazladır.',
              ' t above this scenario’s working inventory target.',
              '\u00a0t.',
              '\u00a0t.',
            );
      const note = document.createElement('p');
      note.textContent = text(
        'Bu sonuç bir teslimatı güvenle kabul edebileceğinizi doğrulamaz. Gerçek boş kapasiteyi ve onaylı saha prosedürlerini ayrıca kontrol edin.',
        'This result does not confirm that a delivery can safely be accepted. Verify actual receiving capacity and approved site procedures separately.',
        'Ce résultat ne confirme pas qu’une livraison peut être reçue en toute sécurité. Vérifiez séparément la place réellement disponible et les procédures approuvées du site.',
        'Este resultado no confirma que se pueda recibir una entrega con seguridad. Compruebe por separado el espacio realmente disponible y los procedimientos aprobados del emplazamiento.',
      );
      result.append(assessment, note);
    };
    form.addEventListener('submit', (event) => event.preventDefault());
    form.addEventListener('input', update);
    // Native reset runs its default action after the event handlers; update in
    // the following task so the result reflects the cleared fields.
    form.addEventListener('reset', () => setTimeout(update, 0));
    root.querySelector('[data-silo-example]')?.addEventListener('click', () => {
      const example: SiloInputs = {
        production: 100,
        dosage: 320,
        lead: 1,
        reserve: 0.5,
        delivery: 28,
        density: 1.2,
        fill: 90,
        unavailable: 4,
        volume: 80,
      };
      fields.forEach((field) => (field.value = String(example[field.name as keyof SiloInputs])));
      update();
    });
  });
}
