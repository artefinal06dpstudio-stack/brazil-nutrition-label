/**
 * ============================================================
 * Rotulagem Nutricional Frontal Brasileira — Lupa "ALTO EM"
 * ============================================================
 *
 * Implementa a rotulagem nutricional frontal da RDC nº 429/2020
 * e da IN nº 75/2020 (Anexos XV, XVII e XVIII).
 *
 * Limiares — Anexo XV (base: 100 g ou 100 ml do alimento tal como
 * exposto à venda; para alimentos que requerem preparo, base = o
 * alimento pronto para o consumo):
 *
 *   Nutriente            Sólidos / semissólidos   Líquidos
 *   Açúcar adicionado    >= 15 g / 100 g          >= 7,5 g / 100 ml
 *   Gordura saturada     >= 6 g / 100 g           >= 3 g / 100 ml
 *   Sódio                >= 600 mg / 100 g        >= 300 mg / 100 ml
 *
 * Basta UM dos três nutrientes atingir o limite para a frontal ser
 * obrigatória. A tolerância de fiscalização de 20% NÃO se aplica
 * aos limites da frontal: um produto com exatamente 15 g/100 g de
 * açúcar adicionado deve declarar a lupa.
 *
 * O símbolo vai na face frontal, na metade superior do painel
 * principal, em superfície contínua. Outros modelos de rotulagem
 * frontal (de outros países) não podem estar visíveis no rótulo.
 * ============================================================
 */

"use client";

import { NutritionData } from "../types/nutrition";

// ─────────────────────────────────────────────
// Limiares — IN nº 75/2020, Anexo XV
// ─────────────────────────────────────────────

export const BRAZIL_FRONT_LABEL_LIMITS = {
  solid: { addedSugars: 15, saturatedFat: 6, sodium: 600 },
  liquid: { addedSugars: 7.5, saturatedFat: 3, sodium: 300 },
} as const;

export type BrazilFrontLabelAlert =
  | "ALTO EM AÇÚCAR ADICIONADO"
  | "ALTO EM GORDURA SATURADA"
  | "ALTO EM SÓDIO";

/**
 * getBrazilFrontLabelAlerts
 *
 * Recebe os valores POR 100 g/ml e devolve os alertas "ALTO EM"
 * aplicáveis. `isLiquid` seleciona os limiares de líquidos.
 */
export function getBrazilFrontLabelAlerts(
  per100: { addedSugars: number; saturatedFat: number; sodium: number },
  isLiquid = false
): BrazilFrontLabelAlert[] {
  const limits = isLiquid
    ? BRAZIL_FRONT_LABEL_LIMITS.liquid
    : BRAZIL_FRONT_LABEL_LIMITS.solid;

  const alerts: BrazilFrontLabelAlert[] = [];
  if (per100.addedSugars >= limits.addedSugars)
    alerts.push("ALTO EM AÇÚCAR ADICIONADO");
  if (per100.saturatedFat >= limits.saturatedFat)
    alerts.push("ALTO EM GORDURA SATURADA");
  if (per100.sodium >= limits.sodium) alerts.push("ALTO EM SÓDIO");
  return alerts;
}

/**
 * per100g
 *
 * Normaliza um valor por porção para a base de 100 g/ml.
 * Fórmula: (valorPorPorcao / servingSize) × 100
 */
export function brazilPer100(value: number, servingSize: number): number {
  const size = Number(servingSize) > 0 ? Number(servingSize) : 100;
  return (value / size) * 100;
}

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

interface BrazilFrontLabelProps {
  data: NutritionData;
  /** true = produto líquido (limiares por 100 ml); false = sólido (padrão). */
  isLiquid?: boolean;
}

export function BrazilFrontLabel({ data, isLiquid = false }: BrazilFrontLabelProps) {
  const servingSize = Number(data.servingSize) > 0 ? Number(data.servingSize) : 100;
  const alerts = getBrazilFrontLabelAlerts(
    {
      addedSugars: brazilPer100(Number(data.addedSugars) || 0, servingSize),
      saturatedFat: brazilPer100(Number(data.saturatedFat) || 0, servingSize),
      sodium: brazilPer100(Number(data.sodium) || 0, servingSize),
    },
    isLiquid
  );

  if (alerts.length === 0) {
    return (
      <div
        className="mt-4 text-sm text-black"
        style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
      >
        Rotulagem frontal não obrigatória: nenhum nutriente atinge os
        limites do Anexo XV da IN nº 75/2020.
      </div>
    );
  }

  return (
    <div
      className="mt-4 inline-block text-black"
      style={{ fontFamily: "'Arial Narrow', Arial, Helvetica, sans-serif" }}
    >
      <div className="text-xs mb-1 font-bold">
        Rotulagem nutricional frontal — IN nº 75/2020, Anexos XV–XVIII
      </div>
      {/* Lupa estilizada (prévia simplificada do símbolo oficial) */}
      <div className="inline-flex flex-col border-2 border-black rounded-lg overflow-hidden bg-white">
        <div className="px-3 py-1 text-center font-bold uppercase bg-white text-black">
          ALTO EM
        </div>
        {alerts.map((alert) => (
          <div
            key={alert}
            className="px-3 py-1 text-center font-bold uppercase bg-black text-white"
          >
            {alert.replace("ALTO EM ", "")}
          </div>
        ))}
      </div>
    </div>
  );
}
