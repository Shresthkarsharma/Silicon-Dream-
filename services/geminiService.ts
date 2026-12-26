import { GoogleGenAI } from '@google/genai';
import { ERA_BENCHMARKS } from '../constants';
import { ReviewBreakdown } from '../types';

const apiKey = process.env.API_KEY || '';

const PUBLICATIONS = [
  'AnandTech Silicon Lab',
  'GSMArena Hardware Test',
  'The Verge Consumer Tech',
  'MKBHD Studio Review',
  'NotebookCheck Teardown',
];

const clampScore = (val: number) => Math.min(9.8, Math.max(1.5, Number(val.toFixed(1))));

export const evaluateHardwareRelease = async (
  design: any,
  stats: {
    performance: number;
    camera: number;
    batteryLife: number;
    appeal: number;
    productionCost: number;
  },
  era: number = 1,
  year: number = 2000,
  unlockedTech: string[] = []
): Promise<ReviewBreakdown> => {
  const bench = ERA_BENCHMARKS[era] || ERA_BENCHMARKS[1];
  const retailPrice = design.retailPrice ?? bench.fairPrice;
  const tuning = design.tuning || {};
  const hasVapor = unlockedTech.includes('cpu_cooling');
  const hasCryo = unlockedTech.includes('cpu_cryo');
  const supplierQuality = design.supplier?.quality ?? 85;
  const hasBloat = design.osFeatures?.includes('bloat');

  // 1. Silicon & Thermal Score
  const perfRatio = stats.performance / bench.targetPerf;
  let siliconRaw = 6.2 + (perfRatio - 1) * 4.2;

  const isOverclocked =
    (tuning.clockMultiplier ?? 1.0) > 1.08 ||
    tuning.mode === 'turbo' ||
    tuning.mode === 'extreme';
  const thermalThrottled =
    isOverclocked && !hasVapor && !hasCryo && era >= 3;
  if (thermalThrottled) {
    siliconRaw -= 1.4;
  }
  if (design.cpu?.isCustom) {
    siliconRaw += 0.4;
  }
  const siliconScore = clampScore(siliconRaw);

  // 2. Optics & Display Score
  const camRatio = stats.camera / bench.targetCamera;
  const appealRatio = stats.appeal / bench.targetAppeal;
  let opticsRaw = 6.0 + (camRatio - 1) * 3.6 + (appealRatio - 1) * 1.2;
  if ((design.rearCamera?.tier || 1) < era - 1) {
    opticsRaw -= 1.2;
  }
  const opticsScore = clampScore(opticsRaw);

  // 3. Endurance & Power Score
  const batRatio = stats.batteryLife / bench.targetBattery;
  let enduranceRaw = 6.2 + (batRatio - 1) * 4.0;
  if ((tuning.refreshTarget || 60) >= 120 && stats.batteryLife < bench.targetBattery) {
    enduranceRaw -= 1.1;
  }
  if (design.customCharger) {
    enduranceRaw += 0.5;
  }
  const enduranceScore = clampScore(enduranceRaw);

  // 4. Value & Build Quality Score (Strict Price-to-Performance Realism)
  const compositeSpecRatio = (perfRatio * 0.35 + camRatio * 0.25 + batRatio * 0.2 + appealRatio * 0.2);
  const justifiedPrice = bench.fairPrice * Math.pow(Math.max(0.4, compositeSpecRatio), 0.9);
  const priceOverrunRatio = retailPrice / Math.max(50, justifiedPrice);

  let valueRaw = 7.2;
  if (priceOverrunRatio > 1.05) {
    // Steep penalty for overcharging relative to Era & specs
    valueRaw -= Math.pow(priceOverrunRatio - 1.0, 1.35) * 6.8;
  } else if (priceOverrunRatio < 0.92) {
    // Bonus for disruptive pricing
    valueRaw += Math.min(2.2, (0.95 - priceOverrunRatio) * 5.5);
  }

  if (supplierQuality < 70) valueRaw -= 1.3;
  else if (supplierQuality >= 95) valueRaw += 0.4;

  if (hasBloat) valueRaw -= 0.8;
  if (design.accessory) valueRaw += 0.4;

  const valueScore = clampScore(valueRaw);

  // Weighted Overall Score — Value and Silicon carry real weight
  let overallRaw =
    siliconScore * 0.28 +
    opticsScore * 0.24 +
    enduranceScore * 0.20 +
    valueScore * 0.28;

  // Hard ceiling if value or build is terrible
  if (valueScore < 4.0) {
    overallRaw = Math.min(overallRaw, valueScore + 1.4);
  }
  if (supplierQuality < 65) {
    overallRaw -= 0.5;
  }

  const score = clampScore(overallRaw);

  // Deterministic Pros & Hard Cons
  const pros: string[] = [];
  const cons: string[] = [];

  if (perfRatio >= 1.12) {
    pros.push(
      `Class-leading ${design.cpu?.name} compute (${stats.performance} pts vs ${bench.targetPerf} Era benchmark)`
    );
  } else if (perfRatio < 0.88) {
    cons.push(
      `Underpowered ${design.cpu?.name} struggles against ${year} rivals like ${bench.leadRival}`
    );
  }

  if (thermalThrottled) {
    cons.push(
      `Severe thermal throttling under sustained load due to ${tuning.mode} clock profile without vapor chamber cooling`
    );
  }

  if (camRatio >= 1.1) {
    pros.push(`Strong ${design.rearCamera?.name} imaging pipeline with reliable dynamic range`);
  } else if (camRatio < 0.85) {
    cons.push(`Outdated ${design.rearCamera?.name} sensor produces noisy low-light results for ${year}`);
  }

  if (batRatio >= 1.1) {
    pros.push(`Dependable ${design.battery?.name} endurance easily lasts through heavy daily workloads`);
  } else if (batRatio < 0.85) {
    cons.push(`Subpar battery endurance (${stats.batteryLife} pts); requires midday charging`);
  }

  if (priceOverrunRatio > 1.25) {
    cons.push(
      `Overpriced at $${retailPrice} MSRP (Era fair value ~$${Math.round(justifiedPrice)}); undercut by ${bench.leadRival}`
    );
  } else if (priceOverrunRatio <= 0.9) {
    pros.push(`Aggressive $${retailPrice} pricing undercuts ${bench.leadRival} while delivering solid specs`);
  }

  if (supplierQuality < 70) {
    cons.push(`Inconsistent chassis tolerances and high RMA defect rates from ${design.supplier?.name}`);
  } else if (supplierQuality >= 90) {
    pros.push(`Precision ${design.material} fit and finish from ${design.supplier?.name}`);
  }

  if (hasBloat) {
    cons.push(`Pre-installed third-party adware/bloatware degrades the out-of-box OS experience`);
  }

  if (design.customCharger || design.accessory) {
    pros.push(
      `In-box ${design.customCharger?.name || design.accessory?.name} bundle adds tangible retail value`
    );
  }

  if (pros.length === 0) {
    pros.push(`Functional ${design.display?.name} panel and serviceable daily ergonomics`);
  }
  if (cons.length === 0) {
    if (retailPrice > bench.fairPrice) {
      cons.push(`Premium $${retailPrice} price tag keeps it out of reach for budget-conscious buyers`);
    } else {
      cons.push(`Conservative industrial styling takes few risks against ${bench.leadRival}`);
    }
  }

  const publication = PUBLICATIONS[(year + Math.round(stats.performance)) % PUBLICATIONS.length];

  const buildDeterministicVerdict = (): string => {
    if (score >= 8.4) {
      return `At $${retailPrice}, the ${design.name} is a standout ${year} release that challenges ${bench.leadRival} head-on. Pairing ${design.cpu?.name} with ${design.display?.name}, it delivers genuine engineering discipline without compromising endurance or thermal stability.`;
    }
    if (priceOverrunRatio > 1.3) {
      return `The ${design.name} asks $${retailPrice} in a ${year} market where ${bench.leadRival} sets the bar around $${bench.fairPrice}. While ${design.display?.name} is serviceable, the price-to-performance ratio is impossible to recommend until significant retail discounts arrive.`;
    }
    if (score < 5.5) {
      return `The $${retailPrice} ${design.name} struggles to justify its place in ${year}. Between ${cons[0].toLowerCase()} and fierce competition from ${bench.leadRival}, buyers should look elsewhere.`;
    }
    return `Priced at $${retailPrice}, the ${design.name} is a competent ${year} contender anchored by ${design.cpu?.name} and ${design.display?.name}. However, ${cons[0].toLowerCase()} holds it back from dethroning ${bench.leadRival}.`;
  };

  if (!apiKey) {
    return {
      score,
      siliconScore,
      opticsScore,
      enduranceScore,
      valueScore,
      publication,
      pros: pros.slice(0, 3),
      cons: cons.slice(0, 3),
      verdict: buildDeterministicVerdict(),
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      You are a strict, no-nonsense hardware editor at ${publication} writing a review in the year ${year} (Era ${era}).
      Compare this device against real ${year} market expectations (benchmark rival: ${bench.leadRival}, typical Era flagship price: $${bench.fairPrice}).

      Device: ${design.name}
      Launch Year: ${year}
      Retail MSRP: $${retailPrice} (Unit BOM: $${stats.productionCost})
      Calculated Review Score: ${score} / 10 (Silicon: ${siliconScore}/10, Optics: ${opticsScore}/10, Endurance: ${enduranceScore}/10, Value: ${valueScore}/10)
      Specs: ${design.cpu?.name}, ${design.display?.name}, ${design.rearCamera?.name}, ${design.battery?.name}, ${design.os?.name}, Assembly: ${design.supplier?.name}.
      Strengths: ${pros.join('; ')}
      Flaws: ${cons.join('; ')}

      Write a hard-hitting, realistic 2-3 sentence editorial verdict that directly reflects the ${score}/10 score, calls out its exact flaws or value proposition in ${year}, and avoids generic praise. Plain text only.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return {
      score,
      siliconScore,
      opticsScore,
      enduranceScore,
      valueScore,
      publication,
      pros: pros.slice(0, 3),
      cons: cons.slice(0, 3),
      verdict: response.text?.trim() || buildDeterministicVerdict(),
    };
  } catch {
    return {
      score,
      siliconScore,
      opticsScore,
      enduranceScore,
      valueScore,
      publication,
      pros: pros.slice(0, 3),
      cons: cons.slice(0, 3),
      verdict: buildDeterministicVerdict(),
    };
  }
};

export const generateProductReview = async (design: any): Promise<string> => {
  const res = await evaluateHardwareRelease(
    design,
    {
      performance: design.cpu?.bonus?.perf || 25,
      camera: design.rearCamera?.bonus?.camera || 20,
      batteryLife: design.battery?.bonus?.battery || 30,
      appeal: 30,
      productionCost: 80,
    },
    1,
    2000,
    []
  );
  return res.verdict;
};