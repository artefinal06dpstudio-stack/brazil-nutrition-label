/**
 * ============================================================
 * Tabela Nutricional Brasileira
 * ============================================================
 *
 * Renderiza a tabela nutricional conforme a RDC nº 429/2020 e
 * a IN nº 75/2020 da Anvisa.
 *
 * Regras implementadas (fontes: IN nº 75/2020 e Perguntas e
 * Respostas da Anvisa, 4ª ed., 26/06/2024):
 *
 *   - Nutrientes obrigatórios e ordem do Anexo XI da IN nº 75/2020:
 *     valor energético, carboidratos, açúcares totais,
 *     açúcares adicionados, proteínas, gorduras totais, gorduras
 *     saturadas, gorduras trans, fibras alimentares e sódio.
 *     Colesterol e vitaminas/minerais NÃO são obrigatórios no
 *     formato brasileiro e não são exibidos aqui.
 *   - Bases de declaração: por 100 g (sólidos) ou 100 ml (líquidos)
 *     e por porção. Os dados de entrada do projeto são por porção,
 *     então a coluna de 100 g/ml é calculada como:
 *        valorPor100 = (valorPorPorcao / servingSize) × 100
 *   - %VD = quantidade na porção ÷ VDR (Anexo II) × 100, em números
 *     inteiros. Açúcares totais não têm VDR — a coluna fica em branco.
 *   - VDR (Anexo II): energia 2.000 kcal; carboidratos 300 g;
 *     açúcares adicionados 50 g; proteínas 50 g; gorduras totais
 *     65 g; gorduras saturadas 20 g; gorduras trans 2 g; fibras
 *     alimentares 25 g; sódio 2.000 mg.
 *   - Arredondamento (Anexo III): valor energético e %VD sempre
 *     em números inteiros; valores >= 10 em números inteiros;
 *     valores entre 1 e 10 com 1 casa decimal; valores < 1 g com
 *     1 casa decimal.
 *   - Formatação (Anexo XII): Arial ou Helvetica, caracteres e
 *     linhas 100% pretos sobre fundo branco. Título
 *     "INFORMAÇÃO NUTRICIONAL" em negrito e caixa alta.
 *   - Rodapé obrigatório: "*Percentual de valores diários
 *     fornecidos pela porção."
 *
 * Nota sobre o valor energético: o Anexo XI lista somente kcal.
 * O valor em kJ é exibido entre parênteses como conversão
 * complementar (1 kcal = 4,184 kJ).
 *
 * A rotulagem nutricional frontal (lupa "ALTO EM", Anexos XV–XVIII)
 * é renderizada abaixo da tabela pelo componente BrazilFrontLabel.
 *
 * ATENÇÃO: esta tabela é uma adaptação para consulta e conferência
 * de artes. A validação final deve ser feita pelo responsável
 * técnico, com dados analíticos do produto.
 * ============================================================
 */

"use client";

import { NutritionData } from "../types/nutrition";
import { BrazilFrontLabel } from "./brazil-front-label";

// ─────────────────────────────────────────────
// Constantes — IN nº 75/2020, Anexo II (VDR)
// ─────────────────────────────────────────────

const KCAL_TO_KJ = 4.184;

const BRAZIL_VDR: Record<string, number> = {
  energy: 2000, // kcal
  totalCarbohydrates: 300, // g
  addedSugars: 50, // g
  protein: 50, // g
  totalFat: 65, // g
  saturatedFat: 20, // g
  transFat: 2, // g
  dietaryFiber: 25, // g
  sodium: 2000, // mg
};

// ─────────────────────────────────────────────
// Tipos
// ─────────────────────────────────────────────

interface BrazilNutritionLabelProps {
  data: NutritionData;
  /** Unidade da porção: 'g' para sólidos (padrão) ou 'ml' para líquidos. */
  unit?: "g" | "ml";
  /** true = produto líquido (limiares da lupa por 100 ml). */
  isLiquid?: boolean;
}

type Row = {
  label: string;
  perServing: number;
  unit: "g" | "mg" | "kcal";
  vdrKey?: string;
  /** Nível de indentação do Anexo XI: 0, 1 ou 2. */
  indent: 0 | 1 | 2;
  bold?: boolean;
};

// ─────────────────────────────────────────────
// Formatação — Anexo III da IN nº 75/2020
// ─────────────────────────────────────────────

/** Arredonda um valor declarado conforme o Anexo III. */
function roundDeclared(value: number, unit: "g" | "mg" | "kcal"): number {
  if (unit === "kcal") return Math.round(value);
  if (value >= 10) return Math.round(value);
  if (unit === "mg" && value < 1) return Math.round(value * 100) / 100;
  return Math.round(value * 10) / 10;
}

/** Formata um valor já arredondado, sem zeros decimais desnecessários. */
function formatValue(value: number, unit: "g" | "mg" | "kcal"): string {
  const rounded = roundDeclared(value, unit);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

export function BrazilNutritionLabel({
  data,
  unit = "g",
  isLiquid = false,
}: BrazilNutritionLabelProps) {
  /**
   * servingSize em g ou ml. Usado como denominador da normalização
   * por 100 g/ml. Proteção contra zero/ausente (padrão 100).
   */
  const servingSize = Number(data.servingSize) > 0 ? Number(data.servingSize) : 100;
  const addedSugars = Number(data.addedSugars) || 0;

  /** Normaliza um valor por porção para a base de 100 g/ml. */
  const per100 = (value: number): number => (value / servingSize) * 100;

  /** %VD sobre a porção (após o arredondamento do valor declarado). */
  const percentVD = (perServing: number, vdrKey?: string): string => {
    if (!vdrKey) return "";
    const vdr = BRAZIL_VDR[vdrKey];
    if (!vdr) return "";
    return String(Math.round((perServing / vdr) * 100));
  };

  // Linhas na ordem obrigatória do Anexo XI da IN nº 75/2020.
  const rows: Row[] = [
    { label: "Valor energético", perServing: Number(data.calories) || 0, unit: "kcal", vdrKey: "energy", indent: 0, bold: true },
    { label: "Carboidratos", perServing: Number(data.totalCarbohydrates) || 0, unit: "g", vdrKey: "totalCarbohydrates", indent: 0, bold: true },
    { label: "Açúcares totais", perServing: Number(data.sugars) || 0, unit: "g", indent: 1 },
    { label: "Açúcares adicionados", perServing: addedSugars, unit: "g", vdrKey: "addedSugars", indent: 2 },
    { label: "Proteínas", perServing: Number(data.protein) || 0, unit: "g", vdrKey: "protein", indent: 0, bold: true },
    { label: "Gorduras totais", perServing: Number(data.totalFat) || 0, unit: "g", vdrKey: "totalFat", indent: 0, bold: true },
    { label: "Gorduras saturadas", perServing: Number(data.saturatedFat) || 0, unit: "g", vdrKey: "saturatedFat", indent: 1 },
    { label: "Gorduras trans", perServing: Number(data.transFat) || 0, unit: "g", vdrKey: "transFat", indent: 1 },
    { label: "Fibras alimentares", perServing: Number(data.dietaryFiber) || 0, unit: "g", vdrKey: "dietaryFiber", indent: 0, bold: true },
    { label: "Sódio", perServing: Number(data.sodium) || 0, unit: "mg", vdrKey: "sodium", indent: 0, bold: true },
  ];

  const indentClass = (indent: 0 | 1 | 2) =>
    indent === 2 ? "pl-8" : indent === 1 ? "pl-4" : "";

  return (
    <div
      className="w-[400px] bg-white p-6 border-2 border-black text-black"
      id="nutrition-label"
      style={{
        fontFamily: "Arial, Helvetica, sans-serif",
        WebkitFontSmoothing: "antialiased",
      }}
    >
      {/* ── Título — Anexo XII: negrito, caixa alta, centralizado ── */}
      <div className="text-xl font-bold uppercase text-center border-b-2 border-black pb-2 mb-2">
        Informação Nutricional
      </div>

      {/* ── Subtítulos — Anexo XII ── */}
      <div className="text-sm text-left">
        Porções por embalagem: {data.servingsPerContainer}
      </div>
      <div className="text-sm text-left mb-2">
        Porção: {servingSize} {unit}
      </div>

      {/* ── Tabela ─────────────────────────────────────────────── */}
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="text-left py-1 font-bold"></th>
            <th className="text-center py-1 font-bold">100 {unit}</th>
            <th className="text-center py-1 font-bold">
              {servingSize} {unit}
            </th>
            <th className="text-center py-1 font-bold">%VD*</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const perServingRounded = roundDeclared(row.perServing, row.unit);
            const per100Rounded = roundDeclared(per100(row.perServing), row.unit);
            return (
              <tr key={row.label} className="border-b border-black">
                <td className={`py-1 text-left ${indentClass(row.indent)} ${row.bold ? "font-bold" : ""}`}>
                  {row.label}
                  {row.unit !== "kcal" ? ` (${row.unit})` : ""}
                </td>
                <td className="text-center py-1">
                  {row.unit === "kcal"
                    ? `${per100Rounded} kcal (${Math.round(per100Rounded * KCAL_TO_KJ)} kJ)`
                    : formatValue(per100(row.perServing), row.unit)}
                </td>
                <td className="text-center py-1">
                  {row.unit === "kcal"
                    ? `${perServingRounded} kcal (${Math.round(perServingRounded * KCAL_TO_KJ)} kJ)`
                    : formatValue(row.perServing, row.unit)}
                </td>
                <td className="text-center py-1">
                  {percentVD(perServingRounded, row.vdrKey)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* ── Rodapé obrigatório ─────────────────────────────────── */}
      <div className="mt-2 text-xs leading-tight text-left">
        *Percentual de valores diários fornecidos pela porção.
      </div>

      {/* ── Rotulagem nutricional frontal (lupa "ALTO EM") ─────── */}
      <BrazilFrontLabel data={data} isLiquid={isLiquid} />
    </div>
  );
}
