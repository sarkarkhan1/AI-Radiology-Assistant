# AI Radiology Assistant

## Product Idea and Vision

### 1. Project Overview

**Working name:** AI Radiology Assistant\
**Product category:** Artificial Intelligence in Healthcare / Medical
Imaging\
**Core field:** Radiology\
**Product type:** AI-powered medical imaging analysis platform

The AI Radiology Assistant is a software platform designed to support
qualified healthcare professionals in reviewing medical images. It uses
computer vision and deep-learning models to analyze supported imaging
studies, identify potential abnormalities, highlight suspicious regions,
and prepare structured preliminary findings for professional review.

The product is intended to assist radiologists and other authorized
medical professionals. It is not intended to replace a radiologist,
independently diagnose patients, or make treatment decisions.

### 2. The Problem

Medical imaging is an important part of detecting and assessing injuries
and diseases. Radiologists review many types of scans, including X-rays,
CT scans, MRI scans, and mammograms.

Image interpretation requires specialist expertise and time. AI may be
able to support parts of this workflow by: - Drawing attention to image
regions that may need closer review. - Helping identify patterns
associated with selected abnormalities. - Supporting consistent
measurements for specific imaging tasks. - Organizing findings into a
structured preliminary report.

The platform must be designed around real clinical needs and evaluated
carefully. It must not claim that AI can detect every disease or
interpret every scan accurately.

### 3. Product Vision

Build a reliable, expandable AI radiology support platform that can
assist healthcare professionals with medical-image review across
multiple imaging categories.

The long-term vision is a unified application with separate,
task-specific and clinically validated AI models for different imaging
modalities and abnormalities.

### 4. Mission

Make carefully validated AI-assisted medical-image analysis more
accessible and useful to radiology professionals, while keeping clinical
judgment and responsibility with qualified healthcare professionals.

### 5. Medical Field: Radiology

Radiology is the medical specialty that uses imaging technologies to
examine the inside of the human body and help diagnose, monitor, or
assess injuries and diseases.

The platform may eventually support the following imaging modalities:

-   **X-ray:** Images commonly used to examine bones, joints, and the
    chest. Potential AI tasks could include flagging suspected fractures
    or selected chest abnormalities.
-   **CT (Computed Tomography):** Cross-sectional images used to examine
    internal structures. Potential tasks could include identifying
    selected findings in specific body regions.
-   **MRI (Magnetic Resonance Imaging):** Detailed images of soft
    tissues, the brain, spine, joints, and other structures. Potential
    tasks could include identifying selected abnormalities in validated
    MRI workflows.
-   **Mammography:** Specialized breast imaging used in breast cancer
    screening and assessment. Potential tasks could include flagging
    suspicious findings for radiologist review.
-   **Ultrasound:** Images produced using sound waves. Support may be
    considered later for carefully selected and validated use cases.

Each modality and clinical task requires its own suitable data, model
development, testing, and validation. A single model should not be
assumed to interpret every type of scan.

### 6. Proposed User Workflow

1.  **Authorized image upload:** An authorized user uploads a supported
    medical image or imaging study.
2.  **Image and study checks:** The application checks file
    compatibility, image quality, and whether the study is supported. It
    should flag incomplete or unsuitable inputs.
3.  **AI analysis:** The relevant task-specific model analyzes the
    image.
4.  **Potential finding identification:** The system may classify
    selected findings, localize suspicious regions, or provide
    measurements, depending on the validated model.
5.  **Visual explanation:** Where supported, the application displays
    overlays or markers to show the regions that influenced the model
    output.
6.  **Preliminary result:** The system presents model findings,
    uncertainty or confidence information where appropriately
    calibrated, and relevant limitations.
7.  **Professional review:** A qualified radiologist reviews the
    original images and AI output, makes the clinical interpretation,
    and decides what should be included in the final report.
8.  **Record management:** Authorized users can save, retrieve, and
    audit studies and reviewed reports in accordance with privacy and
    security requirements.

### 7. Proposed Features

-   Secure medical-image upload and study management.
-   Support for selected medical imaging formats.
-   Modality- and task-specific AI analysis.
-   Detection or classification of selected abnormalities.
-   Localization or highlighting of suspicious regions when validated.
-   Relevant measurements for supported tasks.
-   Structured preliminary report generation.
-   Radiologist review, correction, and approval workflow.
-   Study history and audit trail.
-   Role-based access for authorized users.
-   Privacy, security, and data-retention controls.

These are proposed capabilities. They must only be presented as
available features after they have been implemented and appropriately
tested.

### 8. Initial Development Strategy

Although the long-term product may support multiple imaging modalities,
development should begin with one narrow, clearly defined clinical task.

A possible first research prototype is **X-ray fracture detection**.
This would involve selecting a specific anatomical area and fracture
type, obtaining an appropriate legally usable and properly labelled
dataset, training or adapting a model, and evaluating it on data not
used during training.

The first prototype should be treated as a research and educational
system, not a clinical diagnostic product. Its results should not be
used to make patient-care decisions.

Other possible future research areas include: - Selected chest X-ray
findings. - Selected brain CT findings. - Selected MRI findings. -
Mammography-based abnormality assessment.

These should be separate development and validation projects, not
assumed extensions of the first model.

### 9. Intended Users and Customers

Potential users and customers include: - Radiologists and radiology
departments. - Hospitals and healthcare systems. - Diagnostic imaging
centres and laboratories. - Medical researchers and academic
institutions.

The initial product should be developed with input from qualified
radiology professionals. Patient-facing use should not be introduced
without appropriate clinical, safety, privacy, and regulatory review.

### 10. Safety, Ethics, and Regulatory Principles

Medical AI is a high-stakes area. Safety and responsible development
must be core product requirements.

The platform should: - Clearly describe itself as a clinical-support
tool, not an autonomous doctor. - Keep qualified healthcare
professionals responsible for clinical interpretation. - Avoid
presenting model predictions as confirmed diagnoses. - Display
limitations and uncertainty appropriately. - Be evaluated for
sensitivity, specificity, calibration, and performance across relevant
patient groups and imaging settings. - Use independent external
validation and, where appropriate, prospective clinical evaluation
before clinical deployment. - Protect patient information through
appropriate consent, access controls, encryption, secure storage, and
retention policies. - Use datasets only when their licensing,
permissions, provenance, and privacy conditions allow the intended
use. - Maintain audit logs and version records for models and reports. -
Assess applicable medical-device laws and regulatory requirements in
every intended market before deployment.

### 11. Product Positioning

**AI Radiology Assistant** is an AI-powered medical imaging support
platform that helps radiology professionals review selected medical
images by flagging potential abnormalities, highlighting relevant
regions, and organizing preliminary findings for professional
assessment.

### 12. Long-Term Direction

The long-term goal is to develop a unified platform with a collection of
specialized, validated AI models covering selected tasks across X-ray,
CT, MRI, and mammography, with ultrasound considered as a future area.

The platform should expand only when each new task has appropriate data,
clinical collaboration, technical evaluation, and regulatory assessment.

### 13. Guiding Principle

**AI assists. Radiologists decide.**

The product's success should be measured not by the number of conditions
it claims to detect, but by whether its validated tools provide safe,
useful, transparent support in real radiology workflows.

------------------------------------------------------------------------

## Project Prompt

Act as a multidisciplinary product and research team consisting of a
healthcare AI product strategist, radiology-domain researcher,
machine-learning engineer, medical-imaging software architect, UX
designer, and medical-AI safety specialist.

Help plan and develop the **AI Radiology Assistant**, an AI-powered
platform intended to support qualified radiology professionals in
reviewing medical images.

The long-term vision is to support multiple imaging modalities,
potentially including X-ray, CT, MRI, and mammography, through separate
task-specific models. Do not assume one model can analyze every modality
or detect every disease.

For all planning and recommendations:

1.  Prioritize clinical usefulness, patient safety, privacy, and
    evidence over novelty or exaggerated claims.
2.  Distinguish clearly between a research prototype, a validated
    clinical-support tool, and a regulated product.
3.  Recommend beginning with one narrow imaging task and explain the
    rationale.
4.  Identify the clinical workflow, intended users, data requirements,
    model requirements, evaluation methods, limitations, and risks.
5.  Never describe AI predictions as confirmed diagnoses or suggest
    replacing radiologists.
6.  Do not invent dataset permissions, model performance, clinical
    evidence, regulatory approvals, or product capabilities.
7.  Explain technical and medical concepts in clear language while
    maintaining scientific accuracy.
8.  Treat every proposed feature as a hypothesis until it has been
    implemented and tested.
9.  Recommend consultation and collaboration with qualified
    radiologists, clinical researchers, privacy specialists, and
    regulatory experts.
10. Keep the long-term multi-modal vision in view without allowing it to
    make the first development phase unnecessarily broad.

The immediate objective is to refine and validate the product idea
before choosing the technology stack or beginning implementation. Do not
jump into coding unless specifically requested.
