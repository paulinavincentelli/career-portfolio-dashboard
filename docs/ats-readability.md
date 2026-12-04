# ATS Readability Score

This résumé-only score estimates how easily a document can be read and parsed.
It requires no job description, target job, keyword match, experience threshold,
minimum word count, or quantified achievement. Job matching is separate work for
Roles. Existing job descriptions and role-matching features are preserved.

The points below belong to this dashboard. They reflect common compatibility
practices rather than a universal standard, employer ranking, hiring probability,
or guarantee that every ATS will parse the document correctly.

| Readability check | Points |
| --- | ---: |
| Machine-readable original text | 30 |
| Clear section headings | 20 |
| Name present in readable text | 10 |
| Searchable email or phone | 10 |
| Simple reading order and readable typography | 20 |
| Contact details in the document body | 10 |

Known issues lose the corresponding points. Unknown inputs withhold the whole
score and prompt for the missing information. Email and phone are alternatives;
the check does not mandate both. Date ranges are not treated as phone numbers.
Common English section labels are detected automatically. Users can verify other
clear section labels in an uploaded original; no English-language requirement is
imposed by the review.

## Builder drafts

The engine checks the actual printable résumé. Text, name, section markup, contact
information, typography, and table use are known from the generated document, so
scores update automatically with edits and saves. Tables are flagged as a parsing
risk. Opening a readability report does not save or modify a draft.

Reports lead with the specific issue, its page/section, a focused suggested change,
and optional source-text examples. Inferred column findings are labeled possible
risks. Font advice appears only for a font finding. Passed checks and the scoring
breakdown are always visible. Scan details and the scoring method start collapsed,
and uploaded PDFs link directly to the flagged page.

## Uploaded files

PDF, DOCX, and TXT scans run locally and automatically after upload and when saved
résumés need a new scan. There is a visible scanning state. Clear files receive a
score directly; users do not confirm fields the scanner can assess.

- PDF inspection combines extracted text, text positions, font sizes, tagged table
  structure, image regions, and repeated margin-contact patterns. Layout and
  contact-placement findings are heuristics with evidence in the report. PDF page
  text does not have Word-style header/footer semantics.
- DOCX inspection reads body XML, inherited/default font sizes, tables, columns,
  text boxes, and actual header/footer relationships. Contact details found only
  in headers/footers are flagged automatically.
- TXT files are checked as plain text, with repeated aligned-block detection.
- Name and section labels are identified from the extracted content. A profile
  name is used only when that exact name is present as a document line.

Only unresolved findings are presented for clarification, alongside the specific
reason: for example, missing font metadata, rotated page text, a large embedded
image, or an ambiguous name. Unknown findings withhold the overall score. A known
negative finding lowers its weighted component without a question. Users can
choose Correct a scan finding to override a mistaken automated result.

The original is never sent to an external AI service. PDF layout/typography
thresholds and column detection are dashboard heuristics, not universal ATS
rules or a substitute for a complete visual review. Malformed or image-only files
that cannot supply readable text prompt for an unlocked text-based replacement.
Scanned images are not OCR'd.

File changes invalidate scans; target-job metadata does not. Legacy reviews are
not relabeled as automatic scores. Existing confirmations for unchanged files
can fill an uncertain finding, with the evidence identified as prior user input.
Source fingerprints are checked before an asynchronous result is saved, and
original files/review data remain included in portfolio backups.

## Validation

Run from this directory:

```sh
node tests/ats-readability.cjs
node tests/resume-uploads.cjs
python3 build-local.py
```

Coverage includes job-independent scoring, automatic builder updates, no word or
metric requirement, unknown versus known negative inputs, contact/date detection,
source changes, legacy scores, persistence, and upload storage failures.
PDF/DOCX/TXT readers and the review flow are also checked in an isolated browser
preview without modifying the user's live résumé data.

The standalone HTML embeds the parsers and their license notices. PDF extraction
has a 20-page limit; text has a 200,000-character review limit; DOCX archives have
expansion and entry limits. These are technical limits, not ATS requirements.
Upload type and size limits also belong to the dashboard. Employers' application
instructions determine which file formats and sizes their systems accept.

Parsing guidance:

- [Greenhouse résumé parsing](https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse)
- [Workable résumé import](https://jobseekers.workable.com/hc/en-us/articles/360036231313-Import-your-resume-details-to-autofill-the-application)
