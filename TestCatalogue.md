# Test Catalogue

This is a catalogue for the Tests in this repository. It lists the name, where they live, how they are configured to run, and a short description.

---

## ARNS Assessment Platform - Dev UI

| Test | Location | Environment | Description |
| --- | --- | --- | --- |
| [National Rollout Post Agreemet Print Preview](tests/arns-assessment-platform/dev/aap/ui/printPreview.spec.ts#L52) | `tests/arns-assessment-platform/dev/aap/ui/printPreview.spec.ts` | Dev | Automated Playwright scenario: Post Agreemet Print Preview. |
| [National Rollout Pre Agreement Print Preview](tests/arns-assessment-platform/dev/aap/ui/printPreview.spec.ts#L40) | `tests/arns-assessment-platform/dev/aap/ui/printPreview.spec.ts` | Dev | Automated Playwright scenario: Pre Agreement Print Preview. |
| [National Rollout Should Agree Plan](tests/arns-assessment-platform/dev/aap/ui/13.confirmPlan.spec.ts#L78) | `tests/arns-assessment-platform/dev/aap/ui/13.confirmPlan.spec.ts` | Dev | Automated Playwright scenario: should agree plan. |
| [National Rollout Should Create Goal And Steps As National Rollout User](tests/arns-assessment-platform/dev/aap/ui/02.createGoalAndStepsSP.spec.ts#L28) | `tests/arns-assessment-platform/dev/aap/ui/02.createGoalAndStepsSP.spec.ts` | Dev, Local | Automated Playwright scenario: should create goal and steps as national rollout user. |
| [Private Beta Complete A Strengths And Needs Assessment](tests/arns-assessment-platform/dev/san/v1/community/ui/01.completeSANassessment.spec.ts#L24) | `tests/arns-assessment-platform/dev/san/v1/community/ui/01.completeSANassessment.spec.ts` | Dev | Automated Playwright scenario: complete a strengths and needs assessment. |
| [Private Beta Should Agree Plan](tests/arns-assessment-platform/dev/aap/ui/13.confirmPlan.spec.ts#L44) | `tests/arns-assessment-platform/dev/aap/ui/13.confirmPlan.spec.ts` | Dev | Automated Playwright scenario: should agree plan. |
| [Private Beta Should Create Goal And Steps As Private Beta User](tests/arns-assessment-platform/dev/aap/ui/02.createGoalAndStepsSP.spec.ts#L90) | `tests/arns-assessment-platform/dev/aap/ui/02.createGoalAndStepsSP.spec.ts` | Dev, Local | Automated Playwright scenario: should create goal and steps as private beta user. |
| [Private Beta Should Navigate Directly To SAN Historic Version](tests/arns-assessment-platform/dev/san/v1/community/ui/historicVersion.spec.ts#L60) | `tests/arns-assessment-platform/dev/san/v1/community/ui/historicVersion.spec.ts` | Dev | Automated Playwright scenario: should navigate directly to SAN historic version. |
| [Private Beta Should Navigate Directly To Sentence Plan Historic Version](tests/arns-assessment-platform/dev/aap/ui/historicVersion.spec.ts#L55) | `tests/arns-assessment-platform/dev/aap/ui/historicVersion.spec.ts` | Dev | Automated Playwright scenario: should navigate directly to Sentence Plan historic version. |
| [SAN AAP Change Accommodation On A Strengths And Needs Assessment](tests/arns-assessment-platform/dev/san/v1/community/ui/changeSANassessment.spec.ts#L71) | `tests/arns-assessment-platform/dev/san/v1/community/ui/changeSANassessment.spec.ts` | Dev | Automated Playwright scenario: change accommodation on a strengths and needs assessment. |
| [SAN AAP Change Drugs On A Strengths And Needs Assessment](tests/arns-assessment-platform/dev/san/v1/community/ui/changeSANassessment.spec.ts#L42) | `tests/arns-assessment-platform/dev/san/v1/community/ui/changeSANassessment.spec.ts` | Dev | Automated Playwright scenario: change drugs on a strengths and needs assessment. |
| [Should View Criminogenic Needs Information As MPoP User](tests/arns-assessment-platform/dev/arns/ui/viewCriminogenicNeedsFromMPoP.spec.ts#L24) | `tests/arns-assessment-platform/dev/arns/ui/viewCriminogenicNeedsFromMPoP.spec.ts` | Dev | Automated Playwright scenario: should view Criminogenic Needs information as mpop user. |

## ARNS Assessment Platform - Dev API and Auth

| Test | Location | Environment | Description |
| --- | --- | --- | --- |
| [Handover API Get Handover Link](tests/arns-assessment-platform/dev/aap/auth/handover.spec.ts#L53) | `tests/arns-assessment-platform/dev/aap/auth/handover.spec.ts` | Dev | Automated Playwright scenario: Get Handover link. |
| [ModSec AAP](tests/arns-assessment-platform/dev/aap/api/19.sentencePlan.spec.ts#L21) | `tests/arns-assessment-platform/dev/aap/api/19.sentencePlan.spec.ts` | Security | Automated Playwright scenario: Modsec aap. |
| [ModSec Handover](tests/arns-assessment-platform/dev/aap/auth/handover.spec.ts#L68) | `tests/arns-assessment-platform/dev/aap/auth/handover.spec.ts` | Security | Automated Playwright scenario: Modsec handover. |
| [Should View Criminogenic Needs Information As MPoP User](tests/arns-assessment-platform/dev/arns/ui/viewCriminogenicNeedsFromMPoP.spec.ts#L24) | `tests/arns-assessment-platform/dev/arns/ui/viewCriminogenicNeedsFromMPoP.spec.ts` | Dev | Automated Playwright scenario: should view Criminogenic Needs information as mpop user. |

## ARNS Assessment Platform - Test UI

| Test | Location | Environment | Description |
| --- | --- | --- | --- |
| [Should Display Goals, Steps And Sentence Information](tests/arns-assessment-platform/test/arns/ui/18.viewSPFromMPoP.spec.ts#L22) | `tests/arns-assessment-platform/test/arns/ui/18.viewSPFromMPoP.spec.ts` | Test | Automated Playwright scenario: should display goals, steps and sentence information. |
| [Should View Sentence Plan As New Period Of Supervision](tests/arns-assessment-platform/test/aap/ui/newPeriodOfSupervision.spec.ts#L23) | `tests/arns-assessment-platform/test/aap/ui/newPeriodOfSupervision.spec.ts` | Test | Automated Playwright scenario: should view sentence plan as new period of supervision. |
| [Should View Sentence Plan Previous Version As Private Beta User](tests/arns-assessment-platform/test/aap/ui/16.previousVersions.spec.ts#L20) | `tests/arns-assessment-platform/test/aap/ui/16.previousVersions.spec.ts` | Test | Automated Playwright scenario: should view sentence plan previous version as private beta user. |
| [Should View Strengths And Needs Assessment Information As Private Beta User](tests/arns-assessment-platform/test/san/v1/community/ui/03.viewStrengthsAndNeedsFromSentencePlan.spec.ts#L22) | `tests/arns-assessment-platform/test/san/v1/community/ui/03.viewStrengthsAndNeedsFromSentencePlan.spec.ts` | Test | Automated Playwright scenario: should view Strengths and Needs assessment information as private beta user. |
| [Should View Strengths And Needs Previous Version As Private Beta User](tests/arns-assessment-platform/test/aap/ui/16.previousVersions.spec.ts#L40) | `tests/arns-assessment-platform/test/aap/ui/16.previousVersions.spec.ts` | Test | Automated Playwright scenario: should view Strengths and Needs previous version as private beta user. |
| [Should View Strengths And Needs Risks And Needs Scores As Private Beta User](tests/arns-assessment-platform/test/san/v1/community/ui/03.viewStrengthsAndNeedsFromSentencePlan.spec.ts#L45) | `tests/arns-assessment-platform/test/san/v1/community/ui/03.viewStrengthsAndNeedsFromSentencePlan.spec.ts` | Test | Automated Playwright scenario: should view Strengths and Needs risks and needs scores as private beta user. |

## ARNS Assessment Platform - Test API

| Test | Location | Environment | Description |
| --- | --- | --- | --- |
| [Coordinator Counter Signing](tests/arns-assessment-platform/test/san/v1/community/api/coordinator.counter-sign.spec.ts#L78) | `tests/arns-assessment-platform/test/san/v1/community/api/coordinator.counter-sign.spec.ts` | Test | Automated Playwright scenario: Coordinator counter signing. |
| [Coordinator Self Signing](tests/arns-assessment-platform/test/san/v1/community/api/coordinator.self-sign.spec.ts#L73) | `tests/arns-assessment-platform/test/san/v1/community/api/coordinator.self-sign.spec.ts` | Test | Automated Playwright scenario: Coordinator self signing. |

## Sentence Plan Regression

| Test | Location | Environment | Description |
| --- | --- | --- | --- |
| [Person Details Passed Correctly From Training Launcher Default Scenario](tests/sentence-plan-regression/scenarioDetailsPassedCorrectly.spec.ts#L44) | `tests/sentence-plan-regression/scenarioDetailsPassedCorrectly.spec.ts` | Regression | Automated Playwright scenario: Default scenario. |
| [Person Details Passed Correctly From Training Launcher National Rollout](tests/sentence-plan-regression/scenarioDetailsPassedCorrectly.spec.ts#L48) | `tests/sentence-plan-regression/scenarioDetailsPassedCorrectly.spec.ts` | Regression | Automated Playwright scenario: National Rollout. |
| [Person Details Passed Correctly From Training Launcher Private Beta](tests/sentence-plan-regression/scenarioDetailsPassedCorrectly.spec.ts#L52) | `tests/sentence-plan-regression/scenarioDetailsPassedCorrectly.spec.ts` | Regression | Automated Playwright scenario: Private Beta. |

## Legacy / archived tests

| Test | Location | Environment | Description |
| --- | --- | --- | --- |

---

## Notes
