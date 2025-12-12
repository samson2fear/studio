'use server';

/**
 * @fileOverview A flow to control the flashlight intensity based on rotation speed.
 *
 * - controlFlashlightIntensity - A function that adjusts flashlight brightness based on input speed.
 * - ControlFlashlightIntensityInput - The input type for the controlFlashlightIntensity function.
 * - ControlFlashlightIntensityOutput - The return type for the controlFlashlightIntensity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ControlFlashlightIntensityInputSchema = z.object({
  rotationSpeed: z
    .number()
    .describe('The speed of rotation detected by the app.'),
});
export type ControlFlashlightIntensityInput = z.infer<
  typeof ControlFlashlightIntensityInputSchema
>;

const ControlFlashlightIntensityOutputSchema = z.object({
  brightness: z
    .number()
    .describe(
      'The brightness level for the flashlight, ranging from 0 (off) to 1 (maximum brightness).'
    ),
});
export type ControlFlashlightIntensityOutput = z.infer<
  typeof ControlFlashlightIntensityOutputSchema
>;

export async function controlFlashlightIntensity(
  input: ControlFlashlightIntensityInput
): Promise<ControlFlashlightIntensityOutput> {
  return controlFlashlightIntensityFlow(input);
}

const controlFlashlightIntensityPrompt = ai.definePrompt({
  name: 'controlFlashlightIntensityPrompt',
  input: {schema: ControlFlashlightIntensityInputSchema},
  output: {schema: ControlFlashlightIntensityOutputSchema},
  prompt: `You are controlling the brightness of a flashlight based on the user's rotation speed.

The rotation speed is provided as input. Your goal is to translate that speed into a brightness level for the flashlight.

Assume the rotation speed is a raw input value.  You must normalize the rotation speed and cap the brightness at 1, and the floor at 0.

Rotation Speed: {{{rotationSpeed}}}
`, // Added Handlebars syntax
});

const controlFlashlightIntensityFlow = ai.defineFlow(
  {
    name: 'controlFlashlightIntensityFlow',
    inputSchema: ControlFlashlightIntensityInputSchema,
    outputSchema: ControlFlashlightIntensityOutputSchema,
  },
  async input => {
    // Normalize rotation speed to brightness (0 to 1)
    const brightness = Math.max(0, Math.min(1, input.rotationSpeed / 100));

    const {output} = await controlFlashlightIntensityPrompt({
      ...input,
      rotationSpeed: brightness,
    });
    return {
      brightness: output!.brightness,
    };
  }
);
