/* =====================================================================
   content.js — everything you would normally edit lives in this file.

   Save the file and reload the page in your browser to see a change.
   ===================================================================== */

const profile = {
  name: 'Patricia Stöhr',
  affiliation: 'Ulm University',

  // The line under your name. Use '' to hide it.
  tagline: 'PhD Candidate in the Visual Computing Group, Ulm University',

  // A room number shown in the footer, for example 'O27 1234'. '' hides it.
  room: '',

  // One string per paragraph. HTML such as <a href="https://…">a link</a> is allowed.
  bio: [
    'I am a PhD candidate in the <a href="https://viscom.uni-ulm.de/">Visual Computing Group</a> at Ulm University, which I joined in April 2026. I am involved in <a href="https://kemai.uni-ulm.de/">KEMAI</a>, an interdisciplinary research training group that focuses on knowledge infusion and extraction for explainable medical AI.',
    'In 2025, I completed my Master of Science in Artificial Intelligence at Ulm University, graduating with distinction. My Master’s thesis focused on Test-Time Training for medical image analysis.',
    'I earned my Bachelor’s degree in Computer Science from the University of Konstanz in 2023.',
  ],

  // A file inside assets/. Use '' for no photo.
  photo: 'img/Patricia_Stoehr.jpg',

  // Shown in the intro and in the footer. Use '' to hide it.
  email: 'patricia.stoehr@uni-ulm.de',

  // [label, address] pairs. Add, remove or reorder them freely.
  links: [
     // %C3%B6 is how the letter ö is written inside a web address.
    ['LinkedIn', 'https://www.linkedin.com/in/patricia-st%C3%B6hr-85b092326/'],
    ['Google Scholar', 'https://scholar.google.com/citations?user=1V6hlnwAAAAJ'],
    ['GitHub', 'https://github.com/stoehr-pa'],
  ],

  // Listed under "Research interests". Use [] to hide the section.
  interests: [
    'Mechanistic Interpretability',
    'Explainable AI in Medicine',
    'Multimodal AI Integrating Medical Text and Medical Imaging',
  ],

  // A highlighted announcement on the About page. null hides it. To show one:
  //   notice: { title: 'A heading', text: ['First paragraph.', 'Second paragraph.'] },
  notice: null,

  // [description, address] pairs, newest first. The address is optional.
  // Use [] to hide the section.
  talks: [
    ['Paper Oral: MICCAI Workshop CLiMeM (2026) in Strasbourg, France', 'https://climem.github.io/CLiMeM/workshop-program.html'],
  ],
};

/* ---------------------------------------------------------------------
   Publications, newest first. Copy one { … } block to add a paper.

   id        unique short name: lowercase, no spaces
   year      the heading it is listed under on the Publications page
   image     a figure inside assets/ (leave out for no thumbnail)
   selected  true = also shown on the About page
   links     [label, address] pairs; use null as the address for a
             greyed-out button such as ['Code (soon)', null]
   project   optional: gives the paper its own page (see README.md)
   --------------------------------------------------------------------- */
const publications = [
  {
    id: 'projective-steering',
    year: 2026,
    title: 'Projective Steering of In Situ-Identified Attention Heads Improves Directional Relation Prediction in Vision-Language Models',
    authors: 'Patricia Stöhr, Hannah Kniesel, Timo Ropinski',
    venue: 'arXiv preprint 2026',
    image: 'img/projective_steering_overview.png',
    selected: true,
    links: [
      ['arXiv', 'https://arxiv.org/abs/2611.38708'],
      ['Code (soon)', null],
    ],
    // The paper's own page: projects/projective-steering/index.html
    project: {
      name: 'Projective Steering of In Situ-Identified Attention Heads',
      subtitle: 'Improves Directional Relation Prediction in Vision-Language Models',
      affiliation: 'Ulm University',
      teaser: 'img/projective_steering_overview.png',
      teaserAlt: 'Overview of the method: activation patching scores every attention head, a faithfulness analysis selects the roughly 1% of heads that jointly matter, and projective steering amplifies their activations along a spatially discriminative direction, which raises macro-F1 on spatial tasks for Ministral3, Gemma3 and InternVL3.5',
      sections: [
        {
          heading: 'Abstract',
          text: [
            'Despite their strong general capabilities, vision-language models (VLMs) struggle to accurately predict directional relations such as left of, right of, above, below, in front of, and behind. Steering offers a lightweight way to improve model behavior at inference time without expensive weight optimization by shifting internal activations of selected model components (e.g., attention heads). Its effectiveness depends on finding suitable components that influence the desired behavior. Therefore, probing is commonly used to identify steering targets. However, this probing-steering pipeline has two weaknesses. First, probing establishes correlation, not causation: a concept being decodable from a representation does not necessarily influence the final answer. Second, most steering methods add a fixed vector to the activations regardless of the input, which can degrade output quality through over- or under-steering.',
            'In this paper, we are the first to leverage activation patching to reliably identify causally important attention heads to steer, and we propose projective steering, which amplifies a head’s mean-centered activation along a spatially discriminative direction. By combining activation patching with a faithfulness analysis, we find that 1% of the attention heads in the language model decoder drive directional relation prediction. Steering these heads improves accuracy on directional relation tasks by 1.4, 6.5, and 7.9 percentage points on average for InternVL3.5, Ministral3, and Gemma3, respectively, without degrading general visual question answering performance. Our projective steering outperforms all evaluated state-of-the-art inference-time methods designed for spatial tasks. Thus, it offers a minimally invasive, training-free, yet effective approach to mitigate directional relation failures in VLMs. More broadly, these findings suggest that steering targets should be chosen by causal relevance rather than decodability alone, and that steering should adapt to each input rather than applying a uniform shift.',
          ],
        },
        {
          heading: 'Video',
          video: 'videos/video_projective_steering.mp4',
          poster: 'img/projective-steering-video-poster.jpg',     // shown before the video plays
          captions: 'videos/video_projective_steering.en.vtt',    // the subtitles, for the player's CC button
          alt: 'Four-minute narrated overview of the paper',
        },
        {
          heading: 'Method',
          text: [
            '<strong>In situ identification of steering targets.</strong> We combine activation patching with a faithfulness analysis to identify causally relevant steering targets in situ, i.e., directly in the model’s own components. In contrast to methods that train probing classifiers or sparse autoencoders, this requires no auxiliary model. We perform activation patching, where we patch each attention head’s output (at all token positions) individually from a clean run into a corrupted run and compute the recovery score. Activation patching scores heads individually but does not show whether the highest-scoring heads together form a self-contained circuit. Therefore, we construct circuits from the <em>k</em> heads with the highest recovery scores and measure faithfulness (necessity and sufficiency) as a function of the circuit size <em>k</em>. We find that a small set of heads is strongly necessary for directional relation prediction, but no small set is sufficient. We select these necessary heads as steering targets.',
            '<strong>Projective steering.</strong> Projective steering intervenes on a small set of causally important attention heads during inference. Our approach uses two steering parameters: the mean <em>μ</em> and the answer direction <em>v</em> of each head to steer. Semantically, <em>v</em> describes the direction along which the head discriminates the two spatial positions in its activation space. Projective steering modifies the head’s output during the forward pass of an unseen test sample via <em>h</em> ← <em>h</em> + <em>α</em>⟨<em>h</em> − <em>μ</em>, <em>v</em>⟩<em>v</em>, where <em>α</em> denotes the steering strength. The steering rule amplifies the head’s deviation from the mean along <em>v</em>. The update depends on the head’s activation for the given input, which makes it more flexible than shifting the activation by a constant vector, as in previous work.',
          ],
        },
        {
          heading: 'Directional relations dataset',
          text: [
            'We generate three directional relation datasets of increasing complexity. We design them to be easily used to investigate directional relation prediction in VLMs.',
            '<strong>2D Shapes.</strong> We generate synthetic images that visualize two 2D objects in a directional relation on a white background. The objects can have three different shapes (dot, square, or triangle), two different colors (red or blue), and different sizes.',
            '<strong>3D Objects.</strong> We leverage the code from CLEVR to render images showing two objects in a 3D scene. The objects can have eight different colors (red, blue, gray, green, brown, purple, cyan, yellow), three different shapes (sphere, cube, or cylinder), varying sizes, and two different materials (metal or rubber).',
            '<strong>WhatsUp.</strong> This dataset includes images of real-world objects taken from WhatsUp. We group the image pairs by directional relation.',
            'Each image pair shares a question about the objects\' directional relation. The 2D dataset covers two directional relations (left-right, above-below), whereas the 3D datasets add a further relation (front-behind).',
          ],
          image: 'img/projective-steering-datasets.png',
          alt: 'Example image pairs from the 2D Shapes, 3D Objects and WhatsUp datasets with the three question templates',
          caption: '<strong>Datasets.</strong> We use three datasets of increasing complexity: 2D images of geometric shapes, 3D scenes with geometric objects, and images with real-world objects. Each dataset consists of image pairs: one image showing two objects in a directional relation, and its counterpart with the objects’ positions swapped. Each pair shares a directional-relation question.',
        },
        {
          heading: 'Activation patching results',
          text: [
            'We perform activation patching for every attention head in the VLM. Activation patching identifies several LM decoder heads that are causally important. These heads achieve high recovery scores in directional relation tasks (highlighted in red in heatmap below) and lie in the middle to late layers of the LM decoder.',
          ],
          image: 'img/projective-steering-heads.png',
          width: 640,
          alt: 'Heatmaps of the recovery score of every attention head in the language model decoder of Ministral3-3B, InternVL3.5-4B and Gemma3-4B for the left/right, above/below and front/behind tasks',
          caption: [
            '<strong>Head-wise Activation Patching Results.</strong> Performing activation patching on the attention head’s activations identifies heads that restore the correct answer (high recovery scores). Thus, they are causally important for giving the correct answer.',
            'Heads highlighted in red achieve a positive recovery score, which means patching their activation restores the clean run’s answer. The heatmaps also color some heads in blue (negative recovery score). These heads lead the model to prefer the wrong answer.',
          ],
        },
        {
          heading: 'Faithfulness analysis results',
          text: [
            'Ablating as few as 7 heads in Ministral (0.8% of all heads in the LM decoder) reduces faithfulness below 0.1, which means the model retains less than 10% of its original performance. The sufficiency analysis reveals no small stand-alone circuit implementing directional relation prediction. Similar findings also hold for Gemma and InternVL. The computation is spread across the model. However, a sparse set of heads is strongly necessary. These two findings guide our steering target selection. We select the heads that are necessary for directional relation prediction as steering targets.',
          ],
          image: 'img/ministral_faithfulness.png',
          alt: 'Faithfulness of Ministral plotted against circuit size for all datasets and directional relations. Necessity (left) falls from 1.0 to below 0.1 within about eight heads. Sufficiency (right) stays near zero until almost all 832 heads are included.',
          caption: '<strong>Faithfulness Analysis of Ministral.</strong> When ablating the top 7 heads ranked by recovery, the model retains less than 10% of its original performance, i.e., the top 7 are necessary for the behavior (left panel). Ablating all heads, except the top 7, is not sufficient to restore the behavior (right panel).',
        },
        {
          heading: 'Results on directional relation tasks',
          text: [
            'We repeat each experiment five times (with five random seeds) to compute the mean and standard deviation (std) of accuracy and F1 score. Across all VLMs, projective steering is the most successful, followed by AdaptVis and ScalingVis, whereas shift steering is ineffective for every VLM. On directional relation tasks, projective steering achieves a higher F1 score on average for all VLMs than every other method.',
          ],
          table: {
            label: 'Change in F1 on the directional relation test sets',
            textColumns: 2,
            groups: [['', 2], ['2D Shapes', 2], ['3D Objects', 3], ['WhatsUp', 3], ['', 1]],
            head: ['Method', 'Model', 'L–R', 'A–B', 'L–R', 'A–B', 'F–B', 'L–R', 'A–B', 'F–B', 'Average'],
            highlight: ['Projective Steering'],
            rows: [
            ['ScalingVis (ICML 2025)', 'Gemma', '<u>+1.0</u>', '<u>+17.6</u>', '<u>+1.2</u>', '<b>+15.1</b>', '<u>+1.5</u>', '0.0', '<u>+2.6</u>', '<b>+8.4</b>', '+5.9'],
            ['ScalingVis (ICML 2025)', 'InternVL', '0.0', '0.0', '0.0', '0.0', '0.0', '0.0', '<u>+1.2</u>', '<u>+1.5</u>', '<u>+0.3</u>'],
            ['ScalingVis (ICML 2025)', 'Ministral', '−1.8', '0.0', '0.0', '0.0', '0.0', '−0.6', '+2.2', '<u>+2.9</u>', '+0.3'],
            ['AdaptVis (ICML 2025)', 'Gemma', '+0.9', '+17.5', '<u>+1.2</u>', '<u>+15.0</u>', '<b>+8.3</b>', '<u>+0.1</u>', '+1.8', '<b>+8.4</b>', '<u>+6.7</u>'],
            ['AdaptVis (ICML 2025)', 'InternVL', '0.0', '0.0', '0.0', '0.0', '0.0', '0.0', '<u>+1.2</u>', '<u>+1.5</u>', '<u>+0.3</u>'],
            ['AdaptVis (ICML 2025)', 'Ministral', '−1.8', '0.0', '0.0', '0.0', '0.0', '<u>+0.1</u>', '<u>+2.9</u>', '+2.5', '<u>+0.5</u>'],
            ['Shift Steering (NeurIPS 2023)', 'Gemma', '−0.2', '−1.6', '−0.6', '−0.3', '−0.1', '−0.4', '0.0', '0.0', '−0.4'],
            ['Shift Steering (NeurIPS 2023)', 'InternVL', 'N/A', 'N/A', 'N/A', 'N/A', 'N/A', 'N/A', '−0.3', '0.0', '−0.2'],
            ['Shift Steering (NeurIPS 2023)', 'Ministral', '−0.8', '−0.1', 'N/A', 'N/A', 'N/A', '<b>+0.8</b>', '−0.4', '−0.6', '−0.2'],
            ['Projective Steering (Ours)', 'Gemma', '<b>+9.8</b>', '<b>+19.1</b>', '<b>+5.4</b>', '+5.8', '−0.1', '<b>+5.2</b>', '<b>+12.1</b>', '0.0', '<b>+7.2</b>'],
            ['Projective Steering (Ours)', 'InternVL', '0.0', '−0.1', '0.0', '−0.1', '0.0', '−0.2', '<b>+12.6</b>', '<b>+4.1</b>', '<b>+2.0</b>'],
            ['Projective Steering (Ours)', 'Ministral', '<b>+20.4</b>', '<b>+0.2</b>', '0.0', '−2.3', '0.0', '−0.5', '<b>+8.6</b>', '<b>+24.0</b>', '<b>+6.3</b>'],
            ],
          },
          caption: 'Change in F1 (in percentage points) on the directional relation test set relative to each model’s unsteered baseline (Gemma3-4B, InternVL3.5-4B, Ministral3-3B). Largest gain among the four methods per column and model in bold, second largest underlined (improvements only). N/A: shift steering was not run because every train stimulus is answered correctly and shift steering is undefined in this case. Average is the mean over the eight preceding columns. On average, our steering method achieves the highest performance gains for all VLMs. L-R: left-right, A-B: above-below, F-B: front-behind.',
        },
      ],
      bibtex: `@misc{stoehr2026projective,
  title         = {Projective Steering of In Situ-Identified Attention Heads Improves Directional Relation Prediction in Vision-Language Models},
  author        = {St{\\"o}hr, Patricia and Kniesel, Hannah and Ropinski, Timo},
  year          = {2026},
  eprint        = {2611.38708},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2611.38708}
}`,
    },
  },
  {
    id: 'tta-whico',
    year: 2026,
    title: 'Investigating Test-Time Adaptation of Convolutional Neural Networks for Medical Image Analysis under Distribution Shifts',
    authors: 'Patricia Stöhr, Michael Götz, Timo Ropinski, Daniel Santak Wolf',
    venue: 'MICCAI CLiMeM Workshop 2026',
    image: 'img/tta-whico.png',
    selected: true,
    links: [
      ['PDF', 'https://viscom.publications.uni-ulm.de/api/uploads/311/CLiMeM_TTA_SparK_WhiCo_Stoehr.pdf'],
      ['Code', 'https://github.com/stoehr-pa/TTA_SparK_WhiCo_Medical'],
    ],
  },
  
];
