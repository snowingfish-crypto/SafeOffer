# README.md

## Intro 

(?)

## External Sources

| Source | How SafeOffer uses it | Limits |
| --- | --- | --- |
| [Historical case records](historical-cases.json) | Ten summaries drawn from public reports by Chinese authorities, Hong Kong Police, Singapore Police and the US Department of Justice. Each record links to its source and includes a date and tags. | A charge is an allegation. A similar pattern does not identify the sender. |
| [FBI IC3 recruitment advisory](https://www.ic3.gov/PSA/2023/psa230522) and [identity theft advisory](https://www.ic3.gov/PSA/2020/PSA200121) | Further reading in the report. | Advisories stay outside the case index. |
| [GLEIF](https://api.gleif.org/api/v1/lei-records) | Optional company lookup by legal name. | Coverage is limited to entities with an LEI. A matching name does not authenticate an email. |
| [US State Department](https://cadataapi.state.gov/api/TravelAdvisories), [UK travel advice for the US](https://www.gov.uk/foreign-travel-advice/usa/safety-and-security) and [GDACS](https://www.gdacs.org/) | Destination advisories and orange or red disaster alerts. Local coverage depends on explicit mentions. | Countrywide alerts can miss local events. Destination information does not affect the score. |
| [DeepSeek](https://api-docs.deepseek.com/) | Extracts evidence, evaluates risk, translates findings and summarizes destination information. | Model output can vary. Remove private details before submission. |

The [12 fictional offers](Detector%20Test.md) are demo inputs. Their [saved reports](examples.json) are separate from the historical cases. [Case matching](case-sources.mjs) compares shared tags, weighting core patterns three times as heavily as context. The displayed percentage measures overlap. It cannot establish the probability of fraud.

Deployment target is [Render Web Services](https://render.com/docs/web-services).

## AI usage declaration

Used Deepseek to generate the example tests in Detector Test.md.

Used Deepseek to analyse text.

Used Codex for all the codes.
