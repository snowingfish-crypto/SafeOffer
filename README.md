# SafeOffer

### After the Headlines

*Helping people pursue opportunities abroad with confidence.*

## Why does this matter?

When the crackdown on scam compounds in northern Myanmar made international headlines, it exposed an industry built partly on fraudulent promises of well-paid jobs abroad.

The scale was staggering.

- **120,000 people** were estimated to be trapped in forced online scamming operations in Myanmar in 2023. [United Nations](https://digitallibrary.un.org/record/4020504)
- **14 Chinese citizens** died as a result of criminal activities associated with the Ming family's operations in northern Myanmar. [Supreme People's Procuratorate](https://www.spp.gov.cn/zdgz/202601/t20260129_717209.shtml)
- **$501 million** in losses from job and employment agency scams were reported to the US FTC in 2024. [Federal Trade Commission](https://consumer.ftc.gov/consumer-alerts/2025/03/top-scams-2024)

### The other cost of fraud

Fraud also affects people who never become victims.

Following a widely reported trafficking incident in January 2025, Thai Lion Air reported cancellations affecting [20% of its Chinese New Year charter flights from China](https://www.nationthailand.com/business/corporate/40045228).

Fear can discourage people from travelling, studying or working abroad, even when genuine opportunities exist.

For someone receiving their first overseas job or university offer, two mistakes can be costly.

**Trusting a fraudulent opportunity could change their life. Rejecting a genuine one could change it too.**

## Where SafeOffer fits in

Governments dismantle criminal networks. Public awareness campaigns teach people to recognise common scams.

Yet after the headlines disappear, individuals still have to make decisions about their own futures.

SafeOffer is a bilingual verification tool for job seekers and university applicants, designed to help them answer three questions.

| Question | How SafeOffer helps |
| --- | --- |
| Can I trust this offer? | Examines inconsistencies, suspicious requests and the surrounding context. |
| What risks might I face? | Connects findings with documented fraud cases and destination safety information. |
| What should I do next? | Provides specific verification steps before applicants commit money, share documents or travel. |

As students ourselves, we understand how much an admission letter or a first job offer can mean.

We want people to have the confidence to pursue genuine opportunities and the evidence to question suspicious ones.

## Who else is working on it?

Existing tools such as FairMove AI and Job Scam Detector already help applicants identify suspicious recruitment messages.

Our experiments revealed cases where misleading reassurances and contradictory instructions were overlooked, while legitimate warnings triggered false alarms.

SafeOffer explores how contextual analysis, historical evidence and practical verification guidance can address these gaps.

[Read our testing notes and experiments](Detector%20Test.md)

## Why is 24 hours enough?

Existing language models, public records and government advisories allowed us to build a working prototype within the hackathon.

We focused on the moment when an applicant receives an offer and still has time to question it.

That is an opportunity to intervene before money is transferred, personal information is disclosed or a journey begins.

## Beyond the hackathon

We envision SafeOffer supporting applicants throughout their journey.

**Offer verification → Community support → Overseas safety monitoring → Incident reporting → Improved risk detection**

With appropriate privacy protections, future incident reports could help others recognise emerging recruitment schemes.

## Limitations

SafeOffer cannot guarantee authenticity. Its risk score is not a probability of fraud.

Our current evaluation covers twelve fictional offers and ten documented historical cases. Further testing with independently labelled, real-world offers is needed.

Please remove sensitive personal information before submission. Offer text is processed through DeepSeek.

## AI Usage

We used Codex for coding and help for website deployment and DeepSeek for generating fictional test emails and analysing documents.

We integrated Deepseek API for offer analysis.

We used ChatGPT for proofreading and polishing our first hand-written README.md file, video transcripts, and response on background research.

We(ourselves) identified the problem, investigated existing solutions, designed red flag conditions, designed test scenarios, designed the UI, searched for datasets, reviewed the results and directed development.

## Resources

- [Testing notes and fictional offers](Detector%20Test.md)
- [Historical cases and original sources](historical-cases.json)
- [Example reports](examples.json)
- [Development history](patch%20notes.md)

<details>
<summary>External References</summary>

| Source | Purpose |
| --- | --- |
| [FBI Recruitment Advisory](https://www.ic3.gov/PSA/2023/psa230522) | Recruitment fraud awareness |
| [FBI Identity Theft Advisory](https://www.ic3.gov/PSA/2020/PSA200121) | Personal information protection |
| [GLEIF](https://api.gleif.org/api/v1/lei-records) | Legal entity lookup |
| [US State Department](https://cadataapi.state.gov/api/TravelAdvisories) | Travel advisories |
| [UK Foreign Office](https://www.gov.uk/foreign-travel-advice/usa/safety-and-security) | Destination safety information |
| [GDACS](https://www.gdacs.org/) | Disaster alerts |
| [DeepSeek](https://api-docs.deepseek.com/) | Document analysis and translation |

Public records may have incomplete coverage. A registered organisation can still be impersonated. Destination safety information does not affect the fraud risk score.

</details>
