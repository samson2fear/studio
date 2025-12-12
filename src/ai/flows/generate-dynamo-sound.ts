'use server';
/**
 * @fileOverview Dynamo sound generation flow.
 *
 * Generates a dynamo turning sound based on the given rotation speed.
 *
 * @param {number} rotationSpeed - The rotation speed of the dynamo handle.
 * @returns {Promise<string>} - A promise that resolves with a data URI containing the dynamo sound in WAV format.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GenerateDynamoSoundInputSchema = z.object({
  rotationSpeed: z
    .number()
    .describe('The rotation speed of the dynamo handle.'),
});
export type GenerateDynamoSoundInput = z.infer<typeof GenerateDynamoSoundInputSchema>;

const GenerateDynamoSoundOutputSchema = z.object({
  media: z.string().describe('A data URI containing the dynamo sound in WAV format.'),
});
export type GenerateDynamoSoundOutput = z.infer<typeof GenerateDynamoSoundOutputSchema>;

export async function generateDynamoSound(input: GenerateDynamoSoundInput): Promise<GenerateDynamoSoundOutput> {
  return generateDynamoSoundFlow(input);
}

const generateDynamoSoundFlow = ai.defineFlow(
  {
    name: 'generateDynamoSoundFlow',
    inputSchema: GenerateDynamoSoundInputSchema,
    outputSchema: GenerateDynamoSoundOutputSchema,
  },
  async input => {
    const {
      media,
    } = await ai.generate({
      model: ai.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Algenib'},
          },
        },
      },
      prompt: `Generate a continuous, rhythmic, and mechanical dynamo cranking sound. The sound should have a distinct 'click' with each rotation, and the speed of the clicks and the mechanical whirring sound should increase proportionally with the rotation speed of ${input.rotationSpeed} RPM. The sound should resemble a hand-cranked emergency flashlight or radio.`,
    });
    if (!media) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    return {
      media: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
