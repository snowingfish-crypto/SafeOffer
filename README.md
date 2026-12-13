# README

### After the Headlines

When we read about the crackdown on scam compounds in northern Myanmar, We started wondering how people ended up there in the first place.

Sometimes, it starts with a job offer.

And long after the headlines disappear, suspicious offers can still arrive in anyone's inbox.

That's why we built SafeOffer.

## Why does this matter?

A fraudulent offer can cost someone their money, identity, or even personal freedom.

SafeOffer helps job seekers and university applicants identify suspicious requests, compare them with documented cases, and decide what to verify before accepting an offer.

## Who else is working on it?

We tested existing tools, including FairMove AI and Job Scam Detector, using fictional recruitment emails.

One example particularly surprised us.

> We do not request sensitive personal information by email.  
> To complete onboarding, please reply with your SSN and direct-deposit details.

FairMove AI gave this offer a **100% trust score**.

In another test, it flagged an employer's warning **against** purchasing gift cards simply because it mentioned gift cards.

We wanted to see whether a detector could understand the context and catch both mistakes.

[Read our experiments and testing notes](Detector%20Test.md)

## Why is 24 hours enough?

Using existing language models and public data sources, we focused on one complete workflow:

Paste an offer → Examine the evidence → Compare historical cases → Decide what to verify next.

SafeOffer also provides company lookups and destination safety updates, with support for English and Chinese.

## Try it yourself

Explore the 12 built-in fictional offers. We recommend starting with Offers A, B and D.

Would you have accepted them?

## Limitations

SafeOffer cannot guarantee authenticity. Its ten historical cases and twelve fictional examples are insufficient to establish real-world accuracy.

My next step is to evaluate it using independently labelled recruitment emails.

Please remove sensitive information before submitting documents. Offer text is processed through DeepSeek.

## AI Usage

We used Codex for coding and DeepSeek for test email generation and document analysis.

We defined the problem, tested existing solutions, designed the scenarios, reviewed the results and directed development.

## External References

| Source | How SafeOffer uses it | Limits |
| --- | --- | --- |
| [Historical case records](historical-cases.json) | Ten summaries drawn from public reports by Chinese authorities, Hong Kong Police, Singapore Police and the US Department of Justice. Each record links to its source and includes a date and tags. | A charge is an allegation. A similar pattern does not identify the sender. |
| [FBI IC3 recruitment advisory](https://www.ic3.gov/PSA/2023/psa230522) and [identity theft advisory](https://www.ic3.gov/PSA/2020/PSA200121) | Further reading in the report. | Advisories stay outside the case index. |
| [GLEIF](https://api.gleif.org/api/v1/lei-records) | Optional company lookup by legal name. | Coverage is limited to entities with an LEI. A matching name does not authenticate an email. |
| [US State Department](https://cadataapi.state.gov/api/TravelAdvisories), [UK travel advice for the US](https://www.gov.uk/foreign-travel-advice/usa/safety-and-security) and [GDACS](https://www.gdacs.org/) | Destination advisories and orange or red disaster alerts. Local coverage depends on explicit mentions. | Countrywide alerts can miss local events. Destination information does not affect the score. |
| [DeepSeek](https://api-docs.deepseek.com/) | Extracts evidence, evaluates risk, translates findings and summarizes destination information. | Model output can vary. Remove private details before submission. |


## Resources

- [Testing notes](Detector%20Test.md)
- [Historical cases and original sources](historical-cases.json)
- [Example reports](examples.json)
- [Development history](patch%20notes.md)
