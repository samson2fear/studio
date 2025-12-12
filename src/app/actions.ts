'use server';

import {
  controlFlashlightIntensity,
  type ControlFlashlightIntensityInput,
  type ControlFlashlightIntensityOutput,
} from '@/ai/flows/control-flashlight-intensity';
import {
  generateDynamoSound,
  type GenerateDynamoSoundInput,
  type GenerateDynamoSoundOutput,
} from '@/ai/flows/generate-dynamo-sound';

export async function getFlashlightBrightness(
  input: ControlFlashlightIntensityInput
): Promise<ControlFlashlightIntensityOutput> {
  return await controlFlashlightIntensity(input);
}

export async function getDynamoSound(
  input: GenerateDynamoSoundInput
): Promise<GenerateDynamoSoundOutput> {
  return await generateDynamoSound(input);
}
