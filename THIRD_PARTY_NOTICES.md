# Third-Party Notices

## ResumeAI (react-fullstack-resume-builder-capstone)

Source: https://github.com/AsthaChandel123/react-fullstack-resume-builder-capstone

Adapted in this project:
- `src/services/resumeLayout.ts` and `src/components/career/ResumeDocument.tsx`: the single-column "ATS Classic" resume layout (`src/builder/templates/ATSClassic.tsx`).
- `src/services/resumePdf.ts`: the text-based jsPDF export approach (`src/builder/pdf/exportEditablePdf.ts`) and the `asciiSafe` helper (`src/builder/ats/atsScore.ts`). The AcroForm field overlay was removed.

```
MIT License

Copyright (c) 2025 AsthaChandel123

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
