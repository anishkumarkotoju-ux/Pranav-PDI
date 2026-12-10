import { GoogleGenAI, Type } from '@google/genai';
import type { AiDiagnosticResponse } from '../db/schema.ts';
import type { AiPdiReviewResponse } from '../types/autopdi.ts';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function runVehicleDiagnostic(params: {
  queryType: 'photo' | 'video' | 'sound' | 'component';
  promptText: string;
  vehicleSummary?: string;
  scenario?: string;
  checkpointLabel?: string;
  imageBase64?: string;
  imageMimeType?: string;
  mediaBase64?: string;
  mediaMimeType?: string;
}): Promise<AiDiagnosticResponse> {
  const ai = getGeminiClient();

  const effectiveMediaBase64 = params.mediaBase64 || params.imageBase64;
  const effectiveMediaMime = params.mediaMimeType || params.imageMimeType;
  const isVideo = Boolean(effectiveMediaMime?.startsWith('video/'));

  const systemInstruction = [
    'You are AutoPDI Self-Inspection AI Co-Pilot, empowering direct car, SUV, EV, and two-wheeler buyers in India to perform their own thorough Pre-Delivery Inspection (PDI) or pre-purchase audit without hiring a third-party PDI agency.',
    'STRICT SAFETY & ACCURACY RULES:',
    '1. Always distinguish clearly between POSSIBLE causes/observations and CONFIRMED mechanical diagnoses. Use cautious diagnostic language ("possible clue", "may indicate", "requires physical verification").',
    '2. NEVER claim or imply that a vehicle is safe to drive or issue a pass certification based solely on a photograph, video clip, or text description.',
    isVideo
      ? '3. The user has attached a VIDEO clip. Analyze both visual motion/frames (smoke color, panel alignment, lighting/wiper operation, dash warning light sequence, fluid drips, vibrations) AND any engine/cabin/suspension audio present in the clip.'
      : null,
    '4. If brakes, tyres, steering, suspension, airbags, HV battery alerts, fuel/coolant/oil leaks, flood exposure, or structural damage are involved, advise withholding delivery sign-off / in-person workshop inspection before driving.',
    '5. Give concrete, zero-special-tool DIY physical verification steps the customer can do at the stockyard or seller location, plus exact questions or rectification demands for the dealer/seller.',
    '6. When mentioning estimated repair, part, or rectification costs, quote realistic Indian market estimates in INR (₹).',
  ]
    .filter(Boolean)
    .join('\n');

  const contextLines = [
    params.vehicleSummary ? `Vehicle Context: ${params.vehicleSummary}` : null,
    params.scenario ? `Self-PDI Scenario: ${params.scenario}` : null,
    params.checkpointLabel ? `Inspection Checkpoint: ${params.checkpointLabel}` : null,
    `Query Category: ${params.queryType}${isVideo ? ' (Video + Audio Clip Attached)' : ''}`,
    `User Report / Question: ${params.promptText}`,
  ].filter(Boolean);

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  if (effectiveMediaBase64 && effectiveMediaMime) {
    parts.push({
      inlineData: {
        mimeType: effectiveMediaMime,
        data: effectiveMediaBase64,
      },
    });
  }
  parts.push({ text: contextLines.join('\n') });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description:
              'Concise overview distinguishing visual/reported clues from confirmed diagnoses, tailored to direct buyer self-PDI.',
          },
          possibleCauses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                cause: { type: Type.STRING },
                likelihood: {
                  type: Type.STRING,
                  description: 'Must be one of: High, Moderate, Low',
                },
                explanation: { type: Type.STRING },
              },
              required: ['cause', 'likelihood', 'explanation'],
            },
          },
          safetyNotice: {
            type: Type.STRING,
            description:
              'Explicit disclaimer stating that photos or descriptions cannot confirm safety or replace a physical mechanical inspection.',
          },
          recommendedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Actionable physical DIY checks, dealership/seller negotiation points, and INR (₹) cost context.',
          },
          urgency: {
            type: Type.STRING,
            description:
              'Must be one of: Routine, Inspect Soon, Do Not Drive / Immediate Check',
          },
        },
        required: [
          'summary',
          'possibleCauses',
          'safetyNotice',
          'recommendedActions',
          'urgency',
        ],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty diagnostic response.');
  }

  return JSON.parse(rawText) as AiDiagnosticResponse;
}

export async function runFullPdiReview(params: {
  vehicleSummary: string;
  inspectionType: string;
  odometerAtInspection: number;
  vin?: string;
  summaryCounts: {
    total: number;
    passed: number;
    failed: number;
    na: number;
    criticalFails: number;
  };
  failedItems: Array<{
    category: string;
    label: string;
    critical: boolean;
    remarks: string;
  }>;
  remarkedItems: Array<{
    category: string;
    label: string;
    status: string;
    remarks: string;
  }>;
  photos?: Array<{ label: string; mimeType: string; base64: string }>;
}): Promise<AiPdiReviewResponse> {
  const ai = getGeminiClient();

  const systemInstruction = [
    'You are AutoPDI Lead Inspector AI helping an Indian buyer review their self-conducted vehicle Pre-Delivery Inspection (PDI) before signing delivery or paying final balance.',
    'STRICT RULES:',
    '1. Distinguish between customer-reported observations / visual clues in attached photos and confirmed mechanical diagnoses.',
    '2. NEVER declare a vehicle safe to drive or guaranteed defect-free based on checklist entries or photos alone.',
    '3. Watch carefully for Indian PDI red flags: >100 km odometer on a "New Car PDI", missing Form 22/VIN checks, mismatched tyre DOT dates, paint defects, fluid leaks, or critical safety failures.',
    '4. Give practical negotiation/rectification demands in plain language and estimate Indian market INR (₹) repair value where applicable.',
  ].join('\n');

  const promptBody = [
    `Vehicle: ${params.vehicleSummary}`,
    `Inspection Type: ${params.inspectionType}`,
    `Odometer Reading: ${params.odometerAtInspection} km`,
    params.vin ? `VIN / Chassis: ${params.vin}` : null,
    `Checklist Summary: ${params.summaryCounts.passed} Passed, ${params.summaryCounts.failed} Failed (${params.summaryCounts.criticalFails} Critical), ${params.summaryCounts.na} N/A out of ${params.summaryCounts.total} checkpoints.`,
    params.failedItems.length > 0
      ? `Failed Checkpoints:\n${params.failedItems
          .map(
            (f) =>
              `- [${f.critical ? 'CRITICAL' : 'STANDARD'} | ${f.category}] ${f.label}${
                f.remarks ? ` | Buyer Note: "${f.remarks}"` : ''
              }`
          )
          .join('\n')}`
      : 'Failed Checkpoints: None marked failed by buyer.',
    params.remarkedItems.length > 0
      ? `Additional Buyer Remarks:\n${params.remarkedItems
          .map((r) => `- [${r.category} | ${r.status.toUpperCase()}] ${r.label}: "${r.remarks}"`)
          .join('\n')}`
      : null,
    params.photos && params.photos.length > 0
      ? `Attached Defect Photos (${params.photos.length}): ${params.photos
          .map((p) => p.label)
          .join('; ')}`
      : null,
  ]
    .filter(Boolean)
    .join('\n\n');

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  if (params.photos) {
    for (const ph of params.photos.slice(0, 3)) {
      parts.push({
        inlineData: {
          mimeType: ph.mimeType,
          data: ph.base64,
        },
      });
    }
  }
  parts.push({ text: promptBody });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          deliveryGuidance: {
            type: Type.STRING,
            description:
              'Must be one of: HOLD DELIVERY / REJECT UNIT, FIX BEFORE SIGN-OFF, PROCEED WITH PHYSICAL CHECKS',
          },
          executiveSummary: {
            type: Type.STRING,
            description:
              'Clear summary of findings, odometer/stockyard flags, and what photos/notes suggest (without claiming vehicle is certified safe).',
          },
          dealerActionPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Specific demands or written fixes to obtain from the dealership/seller before payment or delivery sign-off.',
          },
          estimatedRectificationInr: {
            type: Type.STRING,
            description:
              'Estimated Indian market rectification/leverage value in INR (₹), or "₹0 (no defects logged)" if none.',
          },
          missedChecksToDoubleCheck: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              '3 to 5 crucial physical checks the buyer should verify in person before driving off.',
          },
          safetyDisclaimer: {
            type: Type.STRING,
            description:
              'Mandatory disclaimer noting AI decision support cannot replace physical mechanical verification or certify safety.',
          },
        },
        required: [
          'deliveryGuidance',
          'executiveSummary',
          'dealerActionPoints',
          'estimatedRectificationInr',
          'missedChecksToDoubleCheck',
          'safetyDisclaimer',
        ],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty PDI review.');
  }

  return JSON.parse(rawText) as AiPdiReviewResponse;
}

