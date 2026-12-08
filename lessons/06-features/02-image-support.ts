/**
 * Lesson 2 — Image support
 * https://academy.claude.com/courses/building-with-the-claude-api/image-support
 *
 * Code: src/lib/images.ts
 * Images: lessons/06-features/images/ — the course's images.zip (from the
 * lesson's downloads), satellite photos of seven properties.
 *
 * An image goes into a user message as a content block, next to a text
 * block. Claude rates each property's wildfire risk. The prompt does the
 * heavy lifting: a step-by-step method, so Claude looks at the image the
 * way an inspector would, and ends with the rating.
 *
 * Run all:  npm run lesson lessons/06-features/02-image-support.ts
 * Some:     npm run lesson -- lessons/06-features/02-image-support.ts prop1.png prop7.png
 */
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'

import { imageBlock } from '@/lib/images.ts'
import {
  type Messages,
  addUserMessage,
  getText,
  sendMessage,
} from '@/lib/messages.ts'
import { heading } from '@/lib/print.ts'

const imagesDir = join(import.meta.dirname, 'images')

// The course's prompt, word for word.
const prompt = `
Analyze the attached satellite image of a property with these specific steps:

1. Residence identification: Locate the primary residence on the property by looking for:
- The largest roofed structure
- Typical residential features (driveway connection, regular geometry)
- Distinction from other structures (garages, sheds, pools)

2. Tree overhang analysis: Examine all trees near the primary residence:
- Identify any trees whose canopy extends directly over any portion of the roof
- Estimate the percentage of roof covered by overhanging branches (0-25%, 25-50%, 50-75%, 75%+)
- Note particularly dense areas of overhang

3. Fire risk assessment: For any overhanging trees, evaluate:
- Potential wildfire vulnerability (ember catch points, continuous fuel paths to structure)
- Proximity to chimneys, vents, or other roof openings if visible
- Areas where branches create a "bridge" between wildland vegetation and the structure

4. Defensible space identification: Assess the property's overall vegetative structure:
- Identify if trees connect to form a continuous canopy over or near the home
- Note any obvious fuel ladders (vegetation that can carry fire from ground to tree to roof)

5. Fire risk rating: Based on your analysis, assign a Fire Risk Rating from 1-4:
- Rating 1 (Low Risk): No tree branches overhanging the roof, good defensible space around the home
- Rating 2 (Moderate Risk): Minimal overhang (<25% of roof), some separation between tree canopies
- Rating 3 (High Risk): Significant overhang (25-50% of roof), connected tree canopies, multiple vulnerability points
- Rating 4 (Severe Risk): Extensive overhang (>50% of roof), dense vegetation against structure

For each item above (1-5), write one sentence summarizing your findings, with your final response being the numerical rating.
`.trim()

const files = process.argv.slice(2)
const images = files.length
  ? files
  : (await readdir(imagesDir)).filter((f) => f.endsWith('.png')).sort()

const ratings: Record<string, string> = {}

for (const file of images) {
  const messages: Messages = []
  // Image first, then the question — Claude does a bit better this way.
  addUserMessage(messages, [
    await imageBlock(join(imagesDir, file)),
    { type: 'text', text: prompt },
  ])

  const message = await sendMessage(messages, { maxTokens: 2000 })
  const text = getText(message)

  heading(file)
  console.log(text)
  // Image tokens are counted as input; ≈ one token per 28×28 px patch.
  console.log(`\ninput tokens: ${message.usage.input_tokens}`)

  // The answer ends with the rating — take the last digit 1-4.
  ratings[file] = text.match(/([1-4])\D*$/)?.[1] ?? '?'
}

heading('Ratings')
console.table(ratings)
