import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Award, BarChart3, BookOpen, BriefcaseBusiness, CalendarDays, Camera, Check, ChevronDown, CircleHelp, Download, FileText, GraduationCap, Home, Layers3, LayoutDashboard, LogIn, Menu, MessageCircle, Mic2, Pause, Play, RotateCcw, Sparkles, Star, Target, Upload, UserRound, Volume2, VolumeX, WandSparkles, X } from 'lucide-react';
import { supabase, supabaseConfigured } from './supabaseClient.js';
import InterviewBot from './InterviewBot.jsx';
import './style.css';

const features = [
  { icon: FileText, number: '01', title: 'Build a sharper resume', text: 'Turn your education, skills, and projects into a clear, professional resume.', color: 'lavender', tag: 'RESUME BUILDER' },
  { icon: Sparkles, number: '02', title: 'Find room to improve', text: 'Get a second look at missing sections, unclear details, and opportunities to strengthen your story.', color: 'peach', tag: 'AI ANALYSIS' },
  { icon: Mic2, number: '03', title: 'Practice with purpose', text: 'Try role-based interview questions, then reflect on your answers and build confidence.', color: 'mint', tag: 'MOCK INTERVIEW' },
];
const steps = ['Add your profile', 'Build or review your resume', 'Practice interview questions', 'Use feedback to improve'];
const walkthrough = [
  { title: 'Start with your story', label: 'PROFILE', text: 'Add your education, strengths, and the work you are proud of.', icon: GraduationCap, detail: 'A profile that sounds like you', narration: 'First, add your education, strengths, and goals to create a profile that sounds like you.' },
  { title: 'Shape your resume', label: 'RESUME BUILDER', text: 'Turn your details into a clear, shareable first draft.', icon: FileText, detail: 'Your experience, clearly presented', narration: 'Next, turn those details into a clear resume draft that you can review and save.' },
  { title: 'Spot your next improvement', label: 'SMART REVIEW', text: 'Review practical prompts that help you add useful detail.', icon: Sparkles, detail: 'Suggestions you can act on', narration: 'Review practical suggestions to make your experience easier to understand.' },
  { title: 'Practice for the role', label: 'MOCK INTERVIEW', text: 'Choose a role and work through a realistic interview question.', icon: Mic2, detail: 'Practice at your own pace', narration: 'Choose a target role and practice a realistic interview question at your own pace.' },
  { title: 'Keep getting stronger', label: 'PERSONAL FEEDBACK', text: 'Reflect on your answer, make an update, and try again.', icon: BarChart3, detail: 'Small steps build confidence', narration: 'Use the feedback to strengthen your next answer, then keep practicing.' },
];
const questions = {
  'Software Developer': [
    'Tell me about a project you built and one technical challenge you had to solve.',
    'How do you approach a bug when the cause is not obvious?',
    'What is something new you taught yourself recently?',
  ],
  'Data Analyst': [
    'How would you explain a data insight to someone without a technical background?',
    'Tell me about a time you used data to answer a difficult question.',
    'How do you check that a dataset is ready to analyze?',
  ],
  'Product Designer': [
    'Walk me through how you would improve a confusing user experience.',
    'How do you decide which user feedback to act on first?',
    'Tell me about a design choice you changed after testing.',
  ],
  'General / Fresher': [
    'Tell me about yourself and what you are hoping to learn in your first role.',
    'What is a project or responsibility you are proud of?',
    'How do you handle a task when you are not sure where to start?',
  ],
  'HR Interview': ["What is your biggest achievement so far?","How did you hear about this position?","Why did you leave your last job?","What is your greatest professional failure and what did you learn from it?","How do you handle a tight deadline?","Describe a situation where you had to solve a difficult problem.","Are you willing to work overtime or on weekends?","What skills can you bring to this company that other candidates can't?","How do you deal with a difficult boss or colleague?","What would your previous manager say about you?","What are you most proud of in your career?","How do you manage time when you have multiple tasks?","Tell me about a time you showed leadership.","What is your approach to working with a team you don't know well?","Have you ever disagreed with a company policy? How did you handle it?","What are you passionate about outside of work?","How do you ensure quality in your work?","Describe a time you had to adapt to a big change at work.","What do you think makes a good manager?","How do you keep yourself motivated when work is repetitive?","If you could change one thing about your previous job, what would it be?","Tell me about a time you went above and beyond for a customer/client.","How do you handle confidential information?","What is your biggest fear about this role?","Are you comfortable working independently with minimal supervision?"],
};

function sampleAnswerFor(question, language = 'en') {
  const q = question.toLowerCase();
  let example;
  if (q.includes('tell me about yourself')) example = [
    'I am a final-year IT student who enjoys turning everyday problems into simple digital tools. In a college project, I helped build a student notice portal with React and Firebase, focusing on making updates easy to find. I am now looking for an entry-level role where I can contribute to a product team, learn from feedback, and keep improving my frontend skills.',
    'मैं अंतिम वर्ष का IT छात्र हूँ और रोज़मर्रा की समस्याओं के लिए आसान डिजिटल समाधान बनाना पसंद करता हूँ। कॉलेज प्रोजेक्ट में मैंने React और Firebase से छात्र सूचना पोर्टल बनाने में योगदान दिया, ताकि ज़रूरी अपडेट आसानी से मिलें। अब मैं ऐसी शुरुआती भूमिका चाहता हूँ जहाँ टीम के साथ काम करूँ, सुझावों से सीखूँ और अपनी frontend skills बेहतर करूँ।',
    'Main final-year IT student hoon aur everyday problems ke liye simple digital tools banana pasand karta hoon. College project mein maine React aur Firebase se student notice portal banane mein contribute kiya, taaki updates dhoondhna easy ho. Ab main entry-level role dhoondh raha hoon jahan product team ko contribute karun, feedback se seekhun aur frontend skills improve karun.'
  ];
  else if (q.includes('strengths and weaknesses')) example = [
    'One strength I bring is breaking a large task into clear steps. During a student portal project, I organized the screens into small components so our team could work in parallel. I can sometimes spend too long polishing details, so I now set a time limit and ask for feedback earlier. That helps me keep quality high without slowing the team down.',
    'मेरी एक खूबी बड़े काम को छोटे, स्पष्ट चरणों में बाँटना है। छात्र पोर्टल प्रोजेक्ट में मैंने स्क्रीन को छोटे components में बाँटा, जिससे टीम साथ-साथ काम कर सकी। कभी-कभी मैं छोटी बातों को ज़्यादा polish करने लगता हूँ, इसलिए अब समय-सीमा तय करता हूँ और जल्दी सुझाव माँगता हूँ। इससे गुणवत्ता बनी रहती है और काम भी समय पर होता है।',
    'Meri ek strength bade task ko clear chhote steps mein todna hai. Student portal project mein maine screens ko chhote components mein organize kiya, jisse team parallel kaam kar saki. Kabhi-kabhi details polish karne mein zyada time lagata hoon, isliye ab time limit rakhta hoon aur jaldi feedback leta hoon. Isse quality bhi rehti hai aur kaam delay nahi hota.'
  ];
  else if (q.includes('hire you') || q.includes('overqualified')) example = [
    'I would bring a strong learning mindset, careful problem-solving, and hands-on practice with React and Python. In a college project, I helped turn a rough idea into a working student portal and improved it after classmates tested it. I understand this is an entry-level role, and I am ready to contribute, take feedback, and grow with the team.',
    'मैं सीखने की इच्छा, ध्यान से समस्या सुलझाने की आदत और React व Python का व्यावहारिक अनुभव लेकर आऊँगा। कॉलेज प्रोजेक्ट में मैंने एक शुरुआती विचार को काम करने वाले छात्र पोर्टल में बदला और सहपाठियों की जाँच के बाद उसमें सुधार किया। मैं समझता हूँ कि यह शुरुआती भूमिका है और योगदान देने, सुझाव लेने व टीम के साथ आगे बढ़ने के लिए तैयार हूँ।',
    'Main learning mindset, patiently problem solve karne ki aadat aur React/Python ka hands-on practice lekar aaunga. College project mein maine ek rough idea ko working student portal mein badla aur classmates ke test karne ke baad improvements kiye. Mujhe pata hai yeh entry-level role hai; main contribute karne, feedback lene aur team ke saath grow karne ke liye ready hoon.'
  ];
  else if (q.includes('work here') || q.includes('our company')) example = [
    'I am interested in this company because the role combines practical problem-solving with products people use every day. I appreciate teams that make complex tasks easier for users, and that is the kind of work I want to contribute to. In my student portal project, I listened to classmates and improved the navigation based on their feedback. I would bring that same user-focused approach to this team.',
    'मैं इस कंपनी में रुचि रखता हूँ क्योंकि यह भूमिका व्यावहारिक समस्या-समाधान को ऐसे उत्पादों से जोड़ती है जिन्हें लोग रोज़ इस्तेमाल करते हैं। मुझे ऐसी टीमें पसंद हैं जो कठिन काम को उपयोगकर्ताओं के लिए आसान बनाती हैं, और मैं इसी तरह के काम में योगदान देना चाहता हूँ। छात्र पोर्टल प्रोजेक्ट में मैंने सहपाठियों की राय सुनकर navigation बेहतर किया। मैं यही user-focused तरीका इस टीम में लाना चाहूँगा।',
    'Mujhe is company mein interest hai kyunki yeh role practical problem-solving ko aise products se jodta hai jo log daily use karte hain. Mujhe aisi teams pasand hain jo complex tasks ko users ke liye easy banati hain. Student portal project mein maine classmates ka feedback lekar navigation improve kiya. Main team mein bhi yahi user-focused approach launga.'
  ];
  else if (q.includes('career goals') || q.includes('five years')) example = [
    'Over the next few years, I want to become a dependable software professional who can own a feature from understanding the user need through testing and release. First, I want to strengthen my fundamentals, learn the team’s tools, and deliver consistently. As I gain experience, I hope to take on more responsibility and help newer teammates learn.',
    'अगले कुछ वर्षों में मैं ऐसा भरोसेमंद software professional बनना चाहता हूँ जो user की ज़रूरत समझने से लेकर testing और release तक किसी feature की ज़िम्मेदारी ले सके। पहले मैं अपनी बुनियाद मज़बूत करना, टीम के tools सीखना और लगातार अच्छा काम देना चाहता हूँ। अनुभव बढ़ने पर ज़्यादा ज़िम्मेदारी लेकर नए साथियों की मदद भी करना चाहूँगा।',
    'Agle kuch saalon mein main dependable software professional banna chahta hoon jo user need samajhne se lekar testing aur release tak kisi feature ki ownership le sake. Pehle fundamentals strong karunga, team ke tools seekhunga aur consistent delivery par focus karunga. Experience aane par zyada responsibility lunga aur naye teammates ko support karunga.'
  ];
  else if (q.includes('salary expectations')) example = [
    'I am looking for compensation that is fair for the responsibilities of the role and aligned with the current market range for an entry-level candidate. I am flexible and would also consider the learning opportunities and overall package. Could you share the range budgeted for this position?',
    'मैं इस भूमिका की ज़िम्मेदारियों और शुरुआती उम्मीदवारों के मौजूदा बाज़ार स्तर के अनुसार उचित वेतन की अपेक्षा रखता हूँ। मैं लचीला हूँ और सीखने के अवसरों तथा पूरे पैकेज को भी ध्यान में रखूँगा। क्या आप इस पद के लिए तय वेतन-सीमा बता सकते हैं?',
    'Main role ki responsibilities aur entry-level candidates ke current market range ke hisaab se fair compensation expect karta hoon. Main flexible hoon aur learning opportunities ke saath overall package bhi consider karunga. Kya aap is position ka budgeted range share kar sakte hain?'
  ];
  else if (q.includes('questions do you have')) example = [
    'Yes, thank you. What would a successful first three months look like for the person joining this role? I would also like to know how the team gives feedback and supports someone as they learn the product and processes.',
    'हाँ, धन्यवाद। इस भूमिका में आने वाले व्यक्ति के लिए शुरुआती तीन महीनों की सफलता कैसी दिखेगी? मैं यह भी जानना चाहूँगा कि टीम नए सदस्य को product और प्रक्रियाएँ सीखते समय किस तरह सुझाव और सहयोग देती है।',
    'Haan, thank you. Is role mein pehle teen months successful hone ka kya matlab hoga? Main yeh bhi jaana chahunga ki team naye member ko product aur processes seekhne ke dauraan feedback aur support kaise deti hai.'
  ];
  else if (q.includes('pressure') || q.includes('stress') || q.includes('prioritize')) example = [
    'During a project deadline, our team had several features still to finish. I listed them by user impact and effort, then focused first on the core notice and search flow. I shared the revised plan with my teammates and checked progress each day. We delivered the main flow on time and moved the less urgent polish into the next update.',
    'एक project deadline के दौरान हमारी टीम के कई features बाकी थे। मैंने उन्हें user पर असर और लगने वाले समय के आधार पर क्रम में रखा, फिर notice और search के मुख्य flow पर पहले काम किया। मैंने टीम के साथ नया plan साझा किया और हर दिन प्रगति देखी। हमने मुख्य सुविधा समय पर पूरी की और कम ज़रूरी सुधार अगले update में रखे।',
    'Project deadline ke waqt team ke kuch features pending the. Maine unhe user impact aur effort ke hisaab se prioritize kiya, phir main notice aur search flow pe focus kiya. Team ke saath updated plan share kiya aur daily progress check ki. Main flow time par deliver hua; chhoti polish next update mein kar li.'
  ];
  else if (q.includes('fail')) example = [
    'In an early version of our student portal, I focused on getting the screens working but did not test the navigation with other students. A few people could not find the latest notice quickly. I took responsibility, watched them use the portal, and simplified the labels and menu. The next round was easier to follow, and I learned to test a simple version with users before polishing it.',
    'हमारे छात्र पोर्टल के शुरुआती version में मैंने screens चलाने पर ध्यान दिया, लेकिन दूसरे छात्रों से navigation जाँच नहीं कराई। कुछ लोगों को नया notice ढूँढने में समय लगा। मैंने इसकी ज़िम्मेदारी ली, उन्हें portal इस्तेमाल करते देखा और labels व menu सरल किए। अगला version समझना आसान था। मैंने सीखा कि polish करने से पहले users के साथ शुरुआती version जाँचना चाहिए।',
    'Student portal ke early version mein maine screens chala di, par doosre students se navigation test nahi karaya. Kuch log latest notice jaldi nahi dhoondh paaye. Maine responsibility li, unhe portal use karte dekha aur labels/menu simple kiye. Next version follow karna easy tha. Maine seekha ki polish se pehle users ke saath basic version test karna chahiye.'
  ];
  else if (q.includes('feedback') || q.includes('criticism') || q.includes('disagreement') || q.includes('teamwork')) example = [
    'During a team project, a teammate and I preferred different menu layouts. I asked what problem each option solved, then we made two quick prototypes and asked classmates to try them. Their feedback showed one layout was easier to scan, so we used it and credited the teammate’s idea in the final design. It reminded me to resolve disagreements with evidence and respect.',
    'एक team project में मेरे teammate और मेरी menu layout को लेकर अलग पसंद थी। मैंने पूछा कि हर option कौन-सी समस्या हल करता है, फिर हमने दो छोटे prototypes बनाकर सहपाठियों से इस्तेमाल करवाए। उनकी राय से एक layout पढ़ना आसान लगा, इसलिए हमने वही चुना और final design में teammate के विचार का श्रेय भी दिया। इससे सीखा कि मतभेद को प्रमाण और सम्मान से सुलझाना चाहिए।',
    'Team project mein mere teammate aur meri menu layout ko lekar alag preference thi. Maine poocha ki dono options kaunsi problem solve karte hain, phir humne do quick prototypes classmates ko try karaye. Feedback se ek layout scan karna easy laga, toh humne use choose kiya aur final design mein teammate ke idea ko credit bhi diya. Disagreement ko evidence aur respect se handle karna seekha.'
  ];
  else if (q.includes('learning new skills') || q.includes('industry trends')) example = [
    'When I need to learn a new tool, I start with its official documentation and build a small feature with it. Recently, I practiced connecting a React page to a Firebase collection and checked the result with sample records. That helped me understand the data flow instead of only memorizing steps. I keep learning by reading release notes and trying one relevant idea at a time.',
    'जब मुझे कोई नया tool सीखना होता है, तो मैं उसकी official documentation पढ़कर उससे छोटा feature बनाता हूँ। हाल में मैंने React page को Firebase collection से जोड़ने का अभ्यास किया और sample records से जाँच की। इससे सिर्फ़ steps याद करने के बजाय data flow समझ आया। मैं release notes पढ़कर और एक समय में एक उपयोगी विचार आज़माकर सीखता रहता हूँ।',
    'Naya tool seekhna ho toh main official documentation dekhta hoon aur usse ek chhota feature banata hoon. Recently React page ko Firebase collection se connect karke sample records ke saath check kiya. Isse sirf steps yaad karne ke bajay data flow samajh aaya. Main release notes padhkar aur ek time par ek useful idea try karke updated rehta hoon.'
  ];
  else if (q.includes('inspiration')) example = [
    'A former teacher inspires me because she made difficult topics feel manageable and always gave students a clear next step. I try to bring that same patience to team projects: explain my thinking, listen carefully, and help move the work forward. Her example reminds me that expertise matters most when it helps other people grow.',
    'मेरे एक पूर्व शिक्षक मुझे प्रेरित करते हैं। वे कठिन विषयों को आसान बना देते थे और हर छात्र को आगे बढ़ने का साफ़ रास्ता बताते थे। मैं team projects में वही धैर्य अपनाने की कोशिश करता हूँ—अपनी सोच समझाना, ध्यान से सुनना और काम आगे बढ़ाने में मदद करना। उनसे सीखा कि असली विशेषज्ञता वही है जो दूसरों को आगे बढ़ाए।',
    'Mere ek former teacher mujhe inspire karte hain. Woh difficult topics ko easy bana dete the aur students ko next step clear batate the. Main team projects mein wahi patience rakhne ki koshish karta hoon—apni thinking explain karna, dhyan se sunna aur kaam aage badhana. Unse seekha ki expertise tab zyada valuable hoti hai jab usse doosre grow karein.'
  ];
  else if (q.includes('toughest decision')) example = [
    'On our student portal project, we had limited time and had to choose between adding optional visual polish or making the notice search easier to use. I recommended improving search first because every student needed to find current information quickly. I explained the trade-off to the team, and we agreed to ship the clearer search flow before adding decorative details. That decision kept the project focused on its main user need.',
    'हमारे छात्र पोर्टल project में समय कम था और हमें optional visual polish या notice search आसान बनाने में से चुनना था। मैंने पहले search सुधारने का सुझाव दिया, क्योंकि हर छात्र को नई जानकारी जल्दी चाहिए थी। मैंने टीम को इसका कारण और trade-off समझाया। हमने सजावटी बदलावों से पहले साफ़ search flow पूरा किया। इससे project मुख्य user need पर केंद्रित रहा।',
    'Student portal project mein time limited tha aur optional visual polish ya notice search easy karne mein se choose karna tha. Maine search pehle improve karne ko kaha, kyunki har student ko latest info jaldi chahiye thi. Team ko trade-off samjhaya aur humne decorative details se pehle clear search flow deliver kiya. Is decision se project user ki main need par focused raha.'
  ];
  else if (q.includes('motivat') || q.includes('success') || q.includes('ideal work environment')) example = [
    'I am most motivated when I can see that my work makes a task easier for someone. While testing our student portal, I saw classmates find an announcement without asking around, which made the improvement feel worthwhile. I do my best work in a team that shares context, gives direct feedback, and leaves room to focus. To me, success means delivering something useful and learning how to make the next version better.',
    'मुझे सबसे ज़्यादा प्रेरणा तब मिलती है जब मेरा काम किसी का काम आसान करे। छात्र पोर्टल की जाँच में मैंने सहपाठियों को बिना पूछे announcement ढूँढते देखा, इसलिए सुधार सार्थक लगा। मैं ऐसी टीम में अच्छा काम करता हूँ जहाँ जानकारी साझा हो, साफ़ सुझाव मिलें और ध्यान से काम करने का समय हो। मेरे लिए सफलता उपयोगी चीज़ देना और अगला version बेहतर बनाना सीखना है।',
    'Mujhe tab motivation milti hai jab mera kaam kisi ka task easy banata hai. Student portal test karte waqt classmates bina poochhe announcement dhoondh paaye, toh improvement useful laga. Main us team mein best kaam karta hoon jo context share kare, clear feedback de aur focus time de. Mere liye success ka matlab useful cheez deliver karna aur next version ko better banana seekhna hai.'
  ];
  else {
    example = [
      'One example I am proud of is a student notice portal our team built for a college project. I worked on the React screens and connected them to Firebase. When classmates told us the latest notices were hard to find, I simplified the navigation and tested it again with them. The updated flow was clearer, and I learned to use feedback early instead of guessing what users need.',
      'मुझे अपने कॉलेज project का छात्र सूचना पोर्टल अच्छा लगता है। मैंने React screens पर काम किया और उन्हें Firebase से जोड़ा। सहपाठियों ने बताया कि नए notices ढूँढना मुश्किल था, तो मैंने navigation सरल किया और उनसे दोबारा जाँच कराई। नया flow अधिक स्पष्ट था। मैंने सीखा कि users की ज़रूरत का अनुमान लगाने के बजाय जल्दी feedback लेना चाहिए।',
      'Mujhe college project ka student notice portal yaad aata hai. Maine React screens par kaam kiya aur unhe Firebase se connect kiya. Classmates ne bataya ki latest notices dhoondhna mushkil tha, toh maine navigation simple karke unke saath dobara test kiya. Updated flow clear tha. Maine seekha ki users ki need guess karne se better hai jaldi feedback lena.'
    ];
  }
  return example[language === 'hi' ? 1 : language === 'hinglish' ? 2 : 0];
}

function buildAnswerRewrites(answer, language, hasAction, hasImpact) {
  const sentences = answer.split(/[.!?।\n]+/).map(sentence => sentence.trim()).filter(Boolean);
  const rules = language === 'hi' ? [
    { pattern: /मदद की/i, replacement: ' [अपना खास योगदान] दिया', reason: 'Replace a general phrase with your exact contribution.' },
    { pattern: /काम किया/i, replacement: ' [खास हिस्सा] तैयार किया', reason: 'Name the thing you personally completed.' },
    { pattern: /अच्छा हूँ|अच्छी हूँ|अच्छे हैं/i, replacement: ' [कौशल] का उपयोग करके [काम] किया', reason: 'Show your skill through an example.' },
    { pattern: /जिम्मेदार था|जिम्मेदार थी/i, replacement: ' [खास ज़िम्मेदारी] संभाली और [नतीजा] हासिल किया', reason: 'Replace a broad claim with an action and outcome.' },
    { pattern: /टीम प्लेयर/i, replacement: 'टीम के साथ मिलकर [लक्ष्य] हासिल किया', reason: 'Explain how you worked with the team.' },
    { pattern: /basically|असल में/i, replacement: '', reason: 'Remove filler and make the point specific.' },
  ] : language === 'hinglish' ? [
    { pattern: /help kiya|madad ki/i, replacement: '[apna specific contribution] diya', reason: 'Replace a general phrase with your exact contribution.' },
    { pattern: /kaam kiya/i, replacement: '[specific part] develop kiya', reason: 'Name the thing you personally completed.' },
    { pattern: /good at|achcha hoon|achchi hoon/i, replacement: '[skill] use karke [task] complete kiya', reason: 'Show your skill through an example.' },
    { pattern: /responsible tha|responsible thi/i, replacement: '[specific responsibility] manage ki aur [result] achieve kiya', reason: 'Replace a broad claim with an action and outcome.' },
    { pattern: /team player/i, replacement: 'team ke saath milkar [goal] achieve kiya', reason: 'Explain how you worked with the team.' },
    { pattern: /\bbasically\b/i, replacement: '', reason: 'Remove filler and make the point specific.' },
  ] : [
    { pattern: /\bworked on\b/i, replacement: 'built [specific part] of', reason: 'Replace a vague phrase with a concrete deliverable.' },
    { pattern: /\bhelped (?:with|to)\b/i, replacement: 'contributed by [your action] to', reason: 'Show what you personally contributed.' },
    { pattern: /\bresponsible for\b/i, replacement: 'managed [specific responsibility] for', reason: 'Replace a broad claim with a specific responsibility.' },
    { pattern: /\b(?:i am |i am a |i\x27m )?good at\b/i, replacement: 'used [specific skill] to', reason: 'Show your skill through a clear action.' },
    { pattern: /\bteam player\b/i, replacement: 'collaborated with [team] to', reason: 'Explain how you worked with the team.' },
    { pattern: /\bhardworking\b/i, replacement: 'completed [specific task] by [time] while', reason: 'Replace a general trait with evidence.' },
    { pattern: /\bbasically\b/i, replacement: '', reason: 'Remove filler and make the point specific.' },
  ];
  const rewrites = [];
  for (const sentence of sentences) {
    for (const rule of rules) {
      const match = sentence.match(rule.pattern);
      if (!match) continue;
      rewrites.push({ original: sentence, phrase: match[0], improved: sentence.replace(rule.pattern, rule.replacement).replace(/\s{2,}/g, ' ').trim(), reason: rule.reason });
      break;
    }
    if (rewrites.length >= 3) break;
  }
  if (rewrites.length) return rewrites;
  const original = sentences[0] || answer.trim();
  const improved = language === 'hi'
    ? 'जब [स्थिति] आई, तब मैंने [ठोस काम] किया और इससे [वास्तविक नतीजा] मिला।'
    : language === 'hinglish'
      ? 'Jab [situation] aayi, tab maine [specific action] kiya aur isse [real result] mila.'
      : 'In [specific situation], I [clear action], which led to [real result].';
  return [{ original, phrase: '', improved, reason: !hasAction ? 'Say what you personally did.' : !hasImpact ? 'Explain the result or evidence.' : 'Add a specific detail to make this sentence memorable.' }];
}

function MarkedPhrase({ text, phrase }) {
  if (!phrase) return <>{text}</>;
  const index = text.toLowerCase().indexOf(phrase.toLowerCase());
  if (index < 0) return <>{text}</>;
  return <>{text.slice(0,index)}<mark>{text.slice(index,index+phrase.length)}</mark>{text.slice(index+phrase.length)}</>;
}

const profileStorageKey = 'careerready.profile-progress.v1';
const languageStorageKey = 'careerready.language.v1';
const hindiCopy = {
  'Home':'होम','About':'परिचय','Features':'विशेषताएँ','How it works':'कैसे काम करता है','FAQ':'सामान्य प्रश्न','Technology':'तकनीक','Dashboard':'डैशबोर्ड','Sign up / Log in':'साइन अप / लॉग इन',
  'YOUR NEXT CHAPTER STARTS HERE':'आपका अगला कदम यहाँ से शुरू होता है','Show up ready':'तैयार होकर आगे बढ़ें','what’s next.':'आगे क्या है।','A student-first career prep platform to help you build a stronger resume, practice interviews, and take your next step with confidence.':'छात्रों के लिए करियर तैयारी मंच: बेहतर रिज़्यूमे बनाएँ, इंटरव्यू का अभ्यास करें और आत्मविश्वास से आगे बढ़ें।','Explore the demo':'डेमो देखें','Discover the project':'प्रोजेक्ट जानें',
  'THE TOOLKIT':'आपके करियर टूल्स','Everything you need':'आगे बढ़ने के लिए ज़रूरी सब कुछ','to':'के लिए','move forward.':'आगे बढ़ें।','From the first draft to the interview room, build momentum one step at a time.':'पहले ड्राफ्ट से इंटरव्यू तक, हर कदम पर अपनी तैयारी बेहतर करें।','Build a sharper resume':'बेहतर रिज़्यूमे बनाएँ','Turn your education, skills, and projects into a clear, professional resume.':'अपनी पढ़ाई, कौशल और प्रोजेक्ट को साफ़, पेशेवर रिज़्यूमे में बदलें।','Find room to improve':'सुधार की जगह पहचानें','Get a second look at missing sections, unclear details, and opportunities to strengthen your story.':'छूटे हुए सेक्शन और अस्पष्ट जानकारी पहचानें, फिर अपने अनुभव को बेहतर ढंग से दिखाएँ।','Practice with purpose':'सोच-समझकर अभ्यास करें','Try role-based interview questions, then reflect on your answers and build confidence.':'भूमिका के अनुसार सवालों का अभ्यास करें और अपने जवाबों से आत्मविश्वास बढ़ाएँ।','Open Resume Builder':'रिज़्यूमे बिल्डर खोलें','Open AI Analysis':'AI विश्लेषण खोलें','Open Mock Interview':'मॉक इंटरव्यू खोलें',
  'RESUME BUILDER':'रिज़्यूमे बिल्डर','AI ANALYSIS':'AI विश्लेषण','MOCK INTERVIEW':'मॉक इंटरव्यू','YOUR CAREERREADY SPACE':'आपका CareerReady स्पेस','Welcome back,':'वापसी पर स्वागत है,','Take one clear step toward your next opportunity.':'अपने अगले अवसर की ओर एक स्पष्ट कदम बढ़ाएँ।','RESUME DETAILS':'रिज़्यूमे विवरण','Details in your current draft':'मौजूदा ड्राफ्ट में विवरण','INTERVIEW TRACKS':'इंटरव्यू श्रेणियाँ','Roles to practice for':'अभ्यास के लिए भूमिकाएँ','YOUR NEXT STEP':'आपका अगला कदम','Choose a career tool':'करियर टूल चुनें','Resume, analysis, and interview tools live on Home.':'रिज़्यूमे, विश्लेषण और इंटरव्यू टूल Home पर हैं।','Go to Home tools':'Home के टूल खोलें','PRIVATE WORKSPACE':'निजी कार्यक्षेत्र','MY PROFILE':'मेरी प्रोफ़ाइल','Back to dashboard':'डैशबोर्ड पर लौटें','Your progress, at a glance.':'आपकी प्रगति एक नज़र में।','See your scores, progress level, and practice days.':'अपने स्कोर, स्तर और अभ्यास के दिनों को देखें।',
  'Your resume, taking shape.':'आपका रिज़्यूमे तैयार हो रहा है।','Add your details and see your resume update as you go.':'अपनी जानकारी भरें और रिज़्यूमे को बनते हुए देखें।','Practice one answer.':'एक जवाब का अभ्यास करें।','Choose a role, answer a question, and review helpful prompts.':'भूमिका चुनें, सवाल का जवाब दें और उपयोगी सुझाव देखें।','Polish your resume.':'अपने रिज़्यूमे को बेहतर बनाएँ।','Improve a resume you already made, then save a stronger draft.':'पहले से बने रिज़्यूमे में सुधार करें और बेहतर ड्राफ्ट सेव करें।',
  'Your resume, taking shape':'आपका रिज़्यूमे तैयार हो रहा है','Add your details and see your resume update as you go.':'अपनी जानकारी भरें और रिज़्यूमे को बनते हुए देखें।','Full name':'पूरा नाम','Email address':'ईमेल पता','Professional headline':'पेशेवर परिचय','Short profile':'संक्षिप्त प्रोफ़ाइल','Education':'शिक्षा','Skills':'कौशल','Featured project':'मुख्य प्रोजेक्ट','Save my draft':'ड्राफ्ट सेव करें','Save as PDF':'PDF के रूप में सेव करें','Draft updated in this session':'ड्राफ्ट अपडेट हो गया','Your draft stays in this browser. PDF export opens the print dialog so you can save a copy.':'आपका ड्राफ्ट इसी ब्राउज़र में रहता है। PDF सेव करने के लिए प्रिंट विंडो खुलेगी।',
  'Practice one answer':'एक जवाब का अभ्यास करें','Pick a role, answer a question, and get a few useful prompts to improve.':'भूमिका चुनें, सवाल का जवाब दें और सुधार के सुझाव पाएँ।','INTERVIEW CATEGORY':'इंटरव्यू श्रेणी','YOUR QUESTION':'आपका सवाल','Take a moment to think':'सोचने के लिए समय लें','YOUR RESPONSE':'आपका जवाब','Review my answer':'मेरे जवाब की समीक्षा करें','Private practice preview':'निजी अभ्यास प्रीव्यू','Answer tip':'जवाब का सुझाव','Try a real example and explain your part in it.':'वास्तविक उदाहरण दें और अपनी भूमिका समझाएँ।','Next question':'अगला सवाल','YOUR ANSWER LEVEL':'आपके जवाब का स्तर','WORDS & PHRASES TO TRY':'आजमाने योग्य शब्द और वाक्यांश','STRONGER ANSWER EXAMPLE':'बेहतर जवाब का उदाहरण','Replace the bracketed prompts with your own true details.':'कोष्ठक वाली जगह पर अपनी सही जानकारी भरें।','The 1–10 practice score checks detail, your actions, results, and reflection. It is a writing guide, not an AI or recruiter rating.':'1–10 अभ्यास स्कोर जवाब की जानकारी, आपके काम, नतीजे और सीख को देखता है। यह लेखन सुझाव है, AI या भर्ती स्कोर नहीं।',
  'Bring the resume you already have.':'अपना मौजूदा रिज़्यूमे लाएँ।','Find gaps, sharpen your wording, edit a better draft, and save it as a PDF.':'कमियाँ पहचानें, भाषा सुधारें, ड्राफ्ट संपादित करें और PDF सेव करें।','See how the review works':'समीक्षा कैसे काम करती है','Upload a photo, file, or paste text.':'फोटो या फ़ाइल अपलोड करें, या टेक्स्ट पेस्ट करें।','For a clear scan, lay the resume flat with good lighting.':'साफ़ स्कैन के लिए रिज़्यूमे को अच्छी रोशनी में सपाट रखें।','Upload resume / photo':'रिज़्यूमे / फोटो अपलोड करें','Open camera':'कैमरा खोलें','RESUME TEXT':'रिज़्यूमे टेक्स्ट','Review my resume':'मेरे रिज़्यूमे की समीक्षा करें','WHAT TO IMPROVE':'क्या सुधारें','STRONGER PHRASES':'बेहतर वाक्यांश','Improved resume draft':'बेहतर रिज़्यूमे ड्राफ्ट','Apply wording suggestions':'भाषा सुझाव लागू करें','Save polished resume as PDF':'बेहतर रिज़्यूमे PDF में सेव करें','Your browser’s print dialog will let you choose “Save as PDF”.':'ब्राउज़र की प्रिंट विंडो में “Save as PDF” चुनें।','This preview uses local structure and wording checks; live Gemini feedback is not connected. PDF, DOCX, or photo text may need to be pasted if this browser cannot extract it automatically.':'इस प्रीव्यू में स्थानीय जाँचें हैं; Gemini AI जुड़ा नहीं है। PDF, DOCX या फोटो से टेक्स्ट न निकले तो उसे पेस्ट करें।',
  'QUICK ANSWERS':'आम सवालों के जवाब','Frequently asked':'अक्सर पूछे जाने वाले','questions.':'सवाल।','Learn what each tool does, how your information is handled, and where to get started.':'हर टूल का काम, आपकी जानकारी का उपयोग और शुरुआत का तरीका जानें।','How was your first try?':'पहला अनुभव कैसा रहा?','Your feedback helps us make CareerReady more useful.':'आपकी राय से CareerReady और उपयोगी बनेगा।','Any feedback for us?':'हमारे लिए कोई सुझाव?','What else should we add?':'हमें और क्या जोड़ना चाहिए?','Send feedback':'राय भेजें','Saved in this browser preview; it is not sent online.':'यह राय इसी ब्राउज़र में सेव होगी, ऑनलाइन नहीं भेजी जाएगी।'
};
Object.assign(hindiCopy, {
  'Software Developer':'सॉफ़्टवेयर डेवलपर','Data Analyst':'डेटा विश्लेषक','Product Designer':'प्रोडक्ट डिज़ाइनर','General / Fresher':'सामान्य / फ्रेशर','HR Interview':'HR इंटरव्यू',
  'Language':'भाषा','Interview Practice':'इंटरव्यू अभ्यास','DASHBOARD · PRACTICE TEST':'डैशबोर्ड · अभ्यास टेस्ट','AI Interview Practice':'AI इंटरव्यू अभ्यास','Choose an interview question and answer by text.':'इंटरव्यू का सवाल चुनें और लिखकर जवाब दें।','INTERVIEWER VOICE':'इंटरव्यूअर की आवाज़','Female':'महिला','Male':'पुरुष','QUESTION':'सवाल','Ask aloud':'आवाज़ में पूछें','YOUR ANSWER':'आपका जवाब','Answer the interviewer in your own words…':'इंटरव्यूअर को अपने शब्दों में जवाब दें…','Listening…':'सुन रहा है…','Answer with microphone':'माइक्रोफ़ोन से जवाब दें','Review this answer':'इस जवाब की समीक्षा करें','PRACTICE FEEDBACK':'अभ्यास की राय','Strong answer structure':'जवाब की संरचना मज़बूत है','A good start; add more detail':'अच्छी शुरुआत; थोड़ी और जानकारी जोड़ें','Use one specific example, explain your own action, and finish with a real result.':'एक ठोस उदाहरण दें, अपना काम समझाएँ और असली नतीजे के साथ जवाब पूरा करें।','Voice playback and speech input use browser features. The answer score is a local practice guide, not a recruiter rating.':'आवाज़ और बोलकर लिखने की सुविधा ब्राउज़र पर निर्भर है। जवाब का स्कोर अभ्यास सुझाव है, भर्ती का मूल्यांकन नहीं।','INTERVIEW PRACTICE':'इंटरव्यू अभ्यास','Practice interview questions and review your written answers.':'इंटरव्यू के सवालों का अभ्यास करें और लिखे हुए जवाबों की समीक्षा करें।','Start interview practice':'अभ्यास शुरू करें','Answer in English, Hindi, or Hinglish.':'English, हिन्दी या Hinglish में जवाब दें।',
  'Software Developer':'सॉफ़्टवेयर डेवलपर','Data Analyst':'डेटा विश्लेषक','Product Designer':'प्रोडक्ट डिज़ाइनर','General / Fresher':'सामान्य / फ्रेशर','HR Interview':'HR इंटरव्यू',
  'Tell me about yourself.':'अपने बारे में बताइए।','Why should we hire you?':'हम आपको नौकरी क्यों दें?','What are your strengths and weaknesses?':'आपकी खूबियाँ और कमज़ोरियाँ क्या हैं?','Why do you want to work here?':'आप यहाँ काम क्यों करना चाहते हैं?','What are your career goals?':'आपके करियर के लक्ष्य क्या हैं?','Do you think you are overqualified for this position?':'क्या आपको लगता है कि आप इस पद के लिए ज़रूरत से ज़्यादा योग्य हैं?','What motivates you to do your job well?':'आपको अपना काम अच्छी तरह करने की प्रेरणा क्या देती है?','Who is your inspiration?':'आपकी प्रेरणा कौन हैं?','How do you define success?':'आप सफलता को कैसे परिभाषित करते हैं?','What was the toughest decision you have made?':'आपका अब तक का सबसे कठिन निर्णय क्या था?','How do you handle pressure and stress?':'आप दबाव और तनाव को कैसे संभालते हैं?','Tell me about a time when you failed.':'ऐसे समय के बारे में बताइए जब आप असफल हुए।','How do you stay updated with industry trends?':'आप उद्योग के नए रुझानों से अपडेट कैसे रहते हैं?','Describe your ideal work environment.':'आपके लिए आदर्श काम का माहौल कैसा है?','How do you handle disagreements with a team member?':'टीम के सदस्य से मतभेद होने पर आप क्या करते हैं?','What are your salary expectations?':'आपकी वेतन अपेक्षाएँ क्या हैं?','Where do you see yourself in five years?':'पाँच साल बाद आप खुद को कहाँ देखते हैं?','How do you approach learning new skills?':'आप नए कौशल सीखने की शुरुआत कैसे करते हैं?','Tell me about a challenge you overcame.':'ऐसी चुनौती के बारे में बताइए जिसे आपने पार किया।','How do you prioritize your work?':'आप अपने काम की प्राथमिकता कैसे तय करते हैं?','What questions do you have for us?':'आप हमसे क्या सवाल पूछना चाहेंगे?','How do you handle constructive criticism?':'आप रचनात्मक आलोचना को कैसे लेते हैं?','Describe your teamwork experience.':'टीम में काम करने का अपना अनुभव बताइए।','What do you know about our company?':'आप हमारी कंपनी के बारे में क्या जानते हैं?','Why should we hire you over other candidates?':'दूसरे उम्मीदवारों के बजाय हम आपको क्यों चुनें?',
  'Tell me about a project you built and one technical challenge you had to solve.':'अपने बनाए किसी प्रोजेक्ट और उसमें हल की गई एक तकनीकी चुनौती के बारे में बताइए।','How do you approach a bug when the cause is not obvious?':'जब बग का कारण साफ़ न हो, तो आप उसे कैसे खोजते हैं?','What is something new you taught yourself recently?':'हाल में आपने कौन-सी नई चीज़ खुद सीखी?','How would you explain a data insight to someone without a technical background?':'बिना तकनीकी जानकारी वाले व्यक्ति को डेटा से मिली बात कैसे समझाएँगे?','Tell me about a time you used data to answer a difficult question.':'ऐसे समय के बारे में बताइए जब आपने कठिन सवाल का जवाब ढूँढने के लिए डेटा इस्तेमाल किया।','How do you check that a dataset is ready to analyze?':'आप कैसे जाँचते हैं कि डेटा विश्लेषण के लिए तैयार है?','Walk me through how you would improve a confusing user experience.':'समझाइए कि आप उलझे हुए यूज़र अनुभव को कैसे बेहतर करेंगे।','How do you decide which user feedback to act on first?':'आप कैसे तय करते हैं कि किस यूज़र सुझाव पर पहले काम करना है?','Tell me about a design choice you changed after testing.':'टेस्टिंग के बाद बदले गए किसी डिज़ाइन फ़ैसले के बारे में बताइए।','Tell me about yourself and what you are hoping to learn in your first role.':'अपने बारे में बताइए और पहली नौकरी में आप क्या सीखना चाहते हैं।','What is a project or responsibility you are proud of?':'किस प्रोजेक्ट या ज़िम्मेदारी पर आपको गर्व है?','How do you handle a task when you are not sure where to start?':'जब समझ न आए कि काम कहाँ से शुरू करें, तो आप क्या करते हैं?',
  'Specific example':'ठोस उदाहरण','Your action':'आपका काम','Result or evidence':'नतीजा या प्रमाण','Learning and growth':'सीख और विकास','Clear detail':'स्पष्ट जानकारी','Strong answer':'मज़बूत जवाब','Good progress':'अच्छी प्रगति','Developing answer':'बेहतर होता जवाब','Needs more detail':'और जानकारी चाहिए','Add a short situation or goal.':'स्थिति या लक्ष्य संक्षेप में बताएँ।','Say what you personally did.':'आपने खुद क्या किया, यह बताएँ।','Explain the result or evidence.':'नतीजा या प्रमाण समझाएँ।','Finish with what you learned.':'अंत में अपनी सीख बताएँ।'
});
Object.assign(hindiCopy, {
  'e.g. Alex Morgan':'जैसे: आरव शर्मा','you@example.com':'आपका ईमेल','e.g. Information Technology student':'जैसे: सूचना प्रौद्योगिकी छात्र','What do you bring to a team?':'आप टीम में क्या योगदान देते हैं?','Degree, institution, year':'डिग्री, संस्थान, वर्ष','React, Python, SQL':'React, Python, SQL','What you built and what it does':'आपने क्या बनाया और यह क्या करता है','Your name':'आपका नाम','Your headline':'आपका परिचय','Your email':'आपका ईमेल','Add a short profile':'एक छोटा परिचय जोड़ें','Add your education':'अपनी शिक्षा जोड़ें','Add your skills':'अपने कौशल जोड़ें','Add a featured project':'एक मुख्य प्रोजेक्ट जोड़ें','PROFILE':'परिचय','PROJECT':'प्रोजेक्ट','LIVE PREVIEW':'लाइव प्रीव्यू','of 7 details added':'में से विवरण जोड़े गए',
  'RESUME REVIEW STUDIO':'रिज़्यूमे समीक्षा स्टूडियो','Bring the resume you already have.':'अपना मौजूदा रिज़्यूमे लाएँ।','Find gaps, sharpen your wording, edit a better draft, and save it as a PDF.':'कमियाँ पहचानें, भाषा सुधारें, ड्राफ्ट संपादित करें और PDF सेव करें।','IN-PAGE VIDEO GUIDE · 20 SECONDS':'पेज के भीतर वीडियो गाइड · 20 सेकंड','See how the review works':'देखें समीक्षा कैसे काम करती है','Play the walkthrough':'गाइड चलाएँ','CAREERREADY · RESUME REVIEW':'CAREERREADY · रिज़्यूमे समीक्षा','PRIVATE WORKSPACE':'निजी कार्यक्षेत्र','STEP':'कदम','Resume added':'रिज़्यूमे जुड़ गया','Review your checklist':'अपनी जाँच सूची देखें','Choose truthful wording':'सही शब्द चुनें','Ready to save as PDF':'PDF सेव करने के लिए तैयार','Pause walkthrough':'गाइड रोकें','Play walkthrough':'गाइड चलाएँ','Turn narration off':'वॉइस बंद करें','Turn narration on':'वॉइस चालू करें','Voice narration unavailable':'वॉइस नैरेशन उपलब्ध नहीं','Narration on':'नैरेशन चालू','Narration off':'नैरेशन बंद','01 / ADD YOUR RESUME':'01 / रिज़्यूमे जोड़ें','Upload a photo, file, or paste text.':'फोटो या फ़ाइल अपलोड करें, या टेक्स्ट पेस्ट करें।','For a clear scan, lay the resume flat with good lighting.':'साफ़ स्कैन के लिए रिज़्यूमे को अच्छी रोशनी में सपाट रखें।','Upload resume / photo':'रिज़्यूमे / फोटो अपलोड करें','Open camera':'कैमरा खोलें','RESUME TEXT':'रिज़्यूमे टेक्स्ट','We review the text you provide. Photo text detection depends on browser support.':'हम आपके दिए टेक्स्ट की समीक्षा करते हैं। फोटो से टेक्स्ट निकालना ब्राउज़र पर निर्भर है।','Paste your current resume here. Include headings, skills, projects, and experience so the review can spot what is missing…':'अपना मौजूदा रिज़्यूमे यहाँ पेस्ट करें। शीर्षक, कौशल, प्रोजेक्ट और अनुभव जोड़ें ताकि कमी पहचान सकें…','Your file stays in this browser preview.':'आपकी फ़ाइल इसी ब्राउज़र प्रीव्यू में रहती है।','STRUCTURE SCORE':'रचना स्कोर','Strong foundation':'मज़बूत आधार','Good start, with room to grow':'अच्छी शुरुआत, सुधार की गुंजाइश है','Let’s strengthen the basics':'आधार को और मज़बूत करें','Quick checks for completeness, action language, and evidence of results.':'पूरेपन, सक्रिय भाषा और नतीजों के प्रमाण की त्वरित जाँच।','Present':'मौजूद','Review this':'जाँचें','Make your resume easier to scan.':'रिज़्यूमे पढ़ना आसान बनाएँ।','Say what you did and why it mattered.':'बताएँ आपने क्या किया और वह क्यों अहम था।','No common weak phrases found. Make each bullet specific and evidence-based.':'आम कमज़ोर वाक्यांश नहीं मिले। हर बिंदु को खास और प्रमाण-आधारित रखें।','Only use a stronger phrase if it accurately describes your work.':'बेहतर वाक्यांश तभी रखें जब वह आपके असली काम को बताए।','02 / POLISH YOUR DRAFT':'02 / अपना ड्राफ्ट बेहतर बनाएँ','Apply suggested phrase fixes, then edit every bracketed prompt to match your real experience.':'सुझाए वाक्यांश लागू करें, फिर कोष्ठक वाली जगह में अपना वास्तविक अनुभव लिखें।','Edit improved resume draft':'बेहतर रिज़्यूमे ड्राफ्ट संपादित करें','This preview uses local structure and wording checks; live Gemini feedback is not connected. PDF, DOCX, or photo text may need to be pasted if this browser cannot extract it automatically.':'इस प्रीव्यू में स्थानीय जाँचें हैं; Gemini AI जुड़ा नहीं है। PDF, DOCX या फोटो से टेक्स्ट न निकले तो उसे पेस्ट करें।','Allow camera access to take a clear photo of your resume.':'रिज़्यूमे की साफ़ फोटो लेने के लिए कैमरा अनुमति दें।','Camera access is unavailable in this browser. Use Upload photo or paste your resume text.':'इस ब्राउज़र में कैमरा उपलब्ध नहीं है। फोटो अपलोड करें या रिज़्यूमे टेक्स्ट पेस्ट करें।','Line up one page of your resume, then capture it.':'रिज़्यूमे का एक पन्ना सामने रखें और फोटो लें।','Camera permission was not available. You can upload a photo or paste the resume text instead.':'कैमरा अनुमति नहीं मिली। इसके बजाय फोटो अपलोड करें या टेक्स्ट पेस्ट करें।','Wait until the camera preview appears, then capture the page.':'कैमरा प्रीव्यू आने तक रुकें, फिर पन्ने की फोटो लें।','Photo captured and text detected. Review the extracted text before analysis.':'फोटो से टेक्स्ट मिला। विश्लेषण से पहले निकला टेक्स्ट जाँचें।','Photo captured. If text was not detected automatically, paste the resume text in the box below.':'फोटो ले ली। टेक्स्ट अपने आप न मिले तो नीचे वाले बॉक्स में पेस्ट करें।','Photo uploaded and text detected. Review the extracted text before analysis.':'फोटो अपलोड हुई और टेक्स्ट मिला। विश्लेषण से पहले निकला टेक्स्ट जाँचें।','Photo uploaded. If text was not detected automatically, paste the resume text in the box below.':'फोटो अपलोड हुई। टेक्स्ट अपने आप न मिले तो नीचे वाले बॉक्स में पेस्ट करें।','Resume text loaded. Review it, then run the analysis.':'रिज़्यूमे टेक्स्ट लोड हुआ। जाँचकर विश्लेषण चलाएँ।','is selected. Copy its text into the box below to analyze it in this browser demo.':'चुनी गई है। इस ब्राउज़र डेमो में विश्लेषण के लिए उसका टेक्स्ट नीचे पेस्ट करें।','This file could not be read. Try a photo, a text file, or paste the resume text below.':'यह फ़ाइल पढ़ी नहीं जा सकी। फोटो, टेक्स्ट फ़ाइल आज़माएँ या नीचे रिज़्यूमे टेक्स्ट पेस्ट करें।','Upload a resume or paste its text before starting the review.':'समीक्षा शुरू करने से पहले रिज़्यूमे अपलोड करें या उसका टेक्स्ट पेस्ट करें।','Review ready. Edit the improved draft before saving it as a PDF.':'समीक्षा तैयार है। PDF सेव करने से पहले बेहतर ड्राफ्ट संपादित करें।','Capture page':'पन्ने की फोटो लें','Cancel':'रद्द करें','Resume photo preview':'रिज़्यूमे फोटो प्रीव्यू','Camera preview of resume':'रिज़्यूमे का कैमरा प्रीव्यू','Edit improved resume draft':'बेहतर रिज़्यूमे ड्राफ्ट संपादित करें'
});
Object.assign(hindiCopy, {
  'Start with your story':'अपनी कहानी से शुरुआत करें','A profile that sounds like you':'आप जैसी लगे ऐसी प्रोफ़ाइल','First, add your education, strengths, and goals to create a profile that sounds like you.':'पहले अपनी पढ़ाई, खूबियाँ और लक्ष्य जोड़ें ताकि प्रोफ़ाइल आपकी लगे।','Shape your resume':'अपना रिज़्यूमे सँवारें','Your experience, clearly presented':'आपका अनुभव साफ़ ढंग से प्रस्तुत','Next, turn those details into a clear resume draft that you can review and save.':'अब इन जानकारियों से ऐसा साफ़ ड्राफ्ट बनाएँ जिसे आप जाँचकर सेव कर सकें।','Spot your next improvement':'अगला सुधार पहचानें','Suggestions you can act on':'काम आने वाले सुझाव','Review practical suggestions to make your experience easier to understand.':'अपने अनुभव को समझने में आसान बनाने वाले सुझाव देखें।','Practice for the role':'भूमिका के लिए अभ्यास करें','Practice at your own pace':'अपनी गति से अभ्यास करें','Choose a target role and practice a realistic interview question at your own pace.':'लक्षित भूमिका चुनें और अपनी गति से असली इंटरव्यू जैसे सवाल का अभ्यास करें।','Keep getting stronger':'और बेहतर बनें','Small steps build confidence':'छोटे कदम आत्मविश्वास बढ़ाते हैं','Use the feedback to strengthen your next answer, then keep practicing.':'राय से अगला जवाब बेहतर करें और अभ्यास जारी रखें।','QUICK PRODUCT FEEDBACK':'उत्पाद पर छोटी राय','Rate CareerReady from 1 to 5':'CareerReady को 1 से 5 तक रेट करें','What worked well, or what felt confusing?':'क्या अच्छा लगा या क्या उलझन वाला था?','Tell us the next feature you would like…':'अगला कौन-सा फीचर चाहते हैं, बताएँ…','YOUR FUTURE IS A WORK IN PROGRESS':'आपका भविष्य लगातार बन रहा है','Your next step':'आपका अगला कदम','starts today.':'आज से शुरू होता है।','Explore the interactive demo':'इंटरैक्टिव डेमो देखें',
  'About the project':'प्रोजेक्ट के बारे में','What is CareerReady?':'CareerReady क्या है?','How do I start using a tool?':'टूल का इस्तेमाल कैसे शुरू करूँ?','Can AI Analysis make my resume perfect?':'क्या AI Analysis मेरा रिज़्यूमे बेहतर बना सकता है?','Can I upload a PDF, Word file, or resume photo?':'क्या PDF, Word फ़ाइल या रिज़्यूमे फोटो अपलोड कर सकता हूँ?','How do I save my resume as a PDF?':'रिज़्यूमे को PDF में कैसे सेव करूँ?','Are interview scores and feedback official ratings?':'क्या इंटरव्यू स्कोर आधिकारिक रेटिंग हैं?','How does the rating and suggestion form work?':'रेटिंग और सुझाव फ़ॉर्म कैसे काम करता है?',
  'What is CareerReady? CareerReady is a student-focused career preparation preview with separate pages for Resume Builder, AI Analysis, and Mock Interview.':'CareerReady छात्रों के लिए करियर तैयारी प्रीव्यू है। इसमें Resume Builder, AI Analysis और Mock Interview के अलग पेज हैं।'
});
const hinglishCopy = {
  'Language':'Bhasha','Home':'Home','About':'Parichay','Features':'Features','How it works':'Kaise kaam karta hai','FAQ':'Aam sawaal','Technology':'Technology','Dashboard':'Dashboard','Sign up / Log in':'Sign up / Log in',
  'YOUR NEXT CHAPTER STARTS HERE':'Aapka agla chapter yahin se shuru hota hai','A student-first career prep platform to help you build a stronger resume, practice interviews, and take your next step with confidence.':'Students ke liye career prep platform: better resume banao, interview practice karo aur confidence ke saath agla step lo.','Explore the demo':'Demo dekho','Discover the project':'Project ke baare mein jaano',
  'THE TOOLKIT':'Aapke career tools','Everything you need':'Aage badhne ke liye sab kuch','move forward.':'Aage badho.','From the first draft to the interview room, build momentum one step at a time.':'Pehle draft se interview tak, har step par apni preparation strong karo.','Build a sharper resume':'Better resume banao','Turn your education, skills, and projects into a clear, professional resume.':'Apni education, skills aur projects ko clear, professional resume mein badlo.','Find room to improve':'Improvement ki jagah dhoondo','Get a second look at missing sections, unclear details, and opportunities to strengthen your story.':'Missing sections aur unclear details pehchano, phir apni story ko better dikhayo.','Practice with purpose':'Purpose ke saath practice karo','Try role-based interview questions, then reflect on your answers and build confidence.':'Role ke hisaab se questions practice karo aur answers se confidence badhao.','Open Resume Builder':'Resume Builder kholo','Open AI Analysis':'AI Analysis kholo','Open Mock Interview':'Mock Interview kholo',
  'RESUME BUILDER':'RESUME BUILDER','AI ANALYSIS':'AI ANALYSIS','MOCK INTERVIEW':'MOCK INTERVIEW','YOUR CAREERREADY SPACE':'Aapka CareerReady space','Welcome back,':'Wapas swagat hai,','Take one clear step toward your next opportunity.':'Apne agle opportunity ki taraf ek clear step lo.','RESUME DETAILS':'RESUME DETAILS','Details in your current draft':'Current draft mein details','INTERVIEW TRACKS':'INTERVIEW CATEGORIES','Roles to practice for':'Practice ke liye roles','YOUR NEXT STEP':'Aapka agla step','INTERVIEW PRACTICE':'INTERVIEW PRACTICE','Practice interview questions and review your written answers.':'Interview questions practice karo aur likhe answers review karo.','Start interview practice':'Interview practice shuru karo','Go to Home tools':'Home ke tools kholo','PRIVATE WORKSPACE':'Private workspace','MY PROFILE':'Meri profile','Back to dashboard':'Dashboard par wapas jao','Your progress, at a glance.':'Aapki progress ek nazar mein.','See your scores, progress level, and practice days.':'Apne scores, level aur practice days dekho.',
  'Your resume, taking shape.':'Aapka resume ban raha hai.','Your resume, taking shape':'Aapka resume ban raha hai','Add your details and see your resume update as you go.':'Apni details bharo aur resume ko banta hua dekho.','Practice one answer.':'Ek answer ki practice karo.','Practice one answer':'Ek answer ki practice karo','Choose a role, answer a question, and review helpful prompts.':'Role chuno, question ka answer do aur helpful suggestions dekho.','Pick a role, answer a question, and get a few useful prompts to improve.':'Role chuno, answer do aur improvement ke liye useful prompts pao.','Polish your resume.':'Apna resume polish karo.','Improve a resume you already made, then save a stronger draft.':'Apne existing resume ko improve karo aur better draft save karo.','Full name':'Poora naam','Email address':'Email address','Professional headline':'Professional intro','Short profile':'Short profile','Education':'Education','Skills':'Skills','Featured project':'Main project','Save my draft':'Mera draft save karo','Save as PDF':'PDF ke roop mein save karo','Draft updated in this session':'Draft update ho gaya','Your draft stays in this browser. PDF export opens the print dialog so you can save a copy.':'Aapka draft isi browser mein rahega. PDF save karne ke liye print window khulegi.',
  'INTERVIEW CATEGORY':'INTERVIEW CATEGORY','YOUR QUESTION':'Aapka question','Take a moment to think':'Sochne ke liye thoda waqt lo','YOUR RESPONSE':'Aapka jawab','Review my answer':'Mere answer ko review karo','Private practice preview':'Private practice preview','Answer tip':'Answer tip','Try a real example and explain your part in it.':'Real example do aur apna role samjhao.','Next question':'Agla question','YOUR ANSWER LEVEL':'Aapke answer ka level','WORDS & PHRASES TO TRY':'Try karne layak words aur phrases','STRONGER ANSWER EXAMPLE':'Better answer ka example','Replace the bracketed prompts with your own true details.':'Bracket wale prompts ko apni sahi details se badlo.','The 1–10 practice score checks detail, your actions, results, and reflection. It is a writing guide, not an AI or recruiter rating.':'1–10 practice score answer ki details, actions, results aur reflection check karta hai. Yeh writing guide hai, recruiter ya AI rating nahi.',
  'Bring the resume you already have.':'Apna existing resume lekar aao.','Find gaps, sharpen your wording, edit a better draft, and save it as a PDF.':'Gaps dhoondo, wording improve karo, draft edit karo aur PDF save karo.','See how the review works':'Review kaise hota hai dekho','Upload a photo, file, or paste text.':'Photo/file upload karo ya text paste karo.','For a clear scan, lay the resume flat with good lighting.':'Clear scan ke liye resume ko achchi light mein seedha rakho.','Upload resume / photo':'Resume / photo upload karo','Open camera':'Camera kholo','RESUME TEXT':'RESUME TEXT','Review my resume':'Mere resume ko review karo','WHAT TO IMPROVE':'Kya improve karna hai','STRONGER PHRASES':'Better phrases','Improved resume draft':'Improved resume draft','Apply wording suggestions':'Wording suggestions lagao','Save polished resume as PDF':'Polished resume PDF mein save karo','Your browser’s print dialog will let you choose “Save as PDF”.':'Browser print window mein “Save as PDF” chuno.','This preview uses local structure and wording checks; live Gemini feedback is not connected. PDF, DOCX, or photo text may need to be pasted if this browser cannot extract it automatically.':'Is preview mein local structure aur wording checks hain; live Gemini connected nahi hai. PDF, DOCX ya photo ka text na nikle toh paste karo.',
  'QUICK ANSWERS':'Common sawaalon ke jawab','Frequently asked':'Aksar pooche jaane wale','questions.':'sawaal.','Learn what each tool does, how your information is handled, and where to get started.':'Har tool ka kaam, information kaise handle hoti hai aur shuruaat kaise karein, jaano.','How was your first try?':'Pehla experience kaisa raha?','Your feedback helps us make CareerReady more useful.':'Aapki feedback se CareerReady aur useful banega.','Any feedback for us?':'Koi feedback dena hai?','What else should we add?':'Humein aur kya add karna chahiye?','Send feedback':'Feedback bhejo','Saved in this browser preview; it is not sent online.':'Yeh feedback isi browser mein save hoga, online nahi bheja jayega.',
  'DASHBOARD · PRACTICE TEST':'DASHBOARD · PRACTICE TEST','AI Interview Practice':'AI Interview Practice','Choose an interview question and answer by text.':'Interview question chuno aur text mein jawab do.','INTERVIEWER VOICE':'Interviewer ki voice','Female':'Female','Male':'Male','QUESTION':'Question','Ask aloud':'Awaaz mein poochho','YOUR ANSWER':'Aapka jawab','Answer the interviewer in your own words…':'Interviewer ko apne shabdon mein jawab do…','Listening…':'Sun raha hai…','Answer with microphone':'Microphone se jawab do','Review this answer':'Is answer ko review karo','PRACTICE FEEDBACK':'Practice feedback','Strong answer structure':'Answer ki structure strong hai','A good start; add more detail':'Achchi shuruaat; thodi aur detail add karo','Use one specific example, explain your own action, and finish with a real result.':'Ek specific example do, apna action samjhao aur real result ke saath finish karo.','Voice playback and speech input use browser features. The answer score is a local practice guide, not a recruiter rating.':'Voice playback aur speech input browser par depend karte hain. Answer score local practice guide hai, recruiter rating nahi.',
  'Tell me about yourself.':'Apne baare mein bataiye.','Why should we hire you?':'Humein aapko job kyun deni chahiye?','What are your strengths and weaknesses?':'Aapki strengths aur weaknesses kya hain?','Why do you want to work here?':'Aap yahan kaam kyun karna chahte hain?','What are your career goals?':'Aapke career goals kya hain?','Do you think you are overqualified for this position?':'Kya aapko lagta hai aap is position ke liye zyada qualified hain?','What motivates you to do your job well?':'Aapko apna kaam achchhe se karne ki motivation kya deti hai?','Who is your inspiration?':'Aapki inspiration kaun hain?','How do you define success?':'Aap success ko kaise define karte hain?','What was the toughest decision you have made?':'Aapka sabse tough decision kya tha?','How do you handle pressure and stress?':'Aap pressure aur stress ko kaise handle karte hain?','Tell me about a time when you failed.':'Aise waqt ke baare mein batayein jab aap fail hue.','How do you stay updated with industry trends?':'Aap industry ke naye trends se updated kaise rehte hain?','Describe your ideal work environment.':'Aapka ideal work environment kaisa hai?','How do you handle disagreements with a team member?':'Team member se disagreement ho toh aap kaise handle karte hain?','What are your salary expectations?':'Aapki salary expectations kya hain?','Where do you see yourself in five years?':'Paanch saal baad aap khud ko kahan dekhte hain?','How do you approach learning new skills?':'Naye skills seekhne ki shuruaat aap kaise karte hain?','Tell me about a challenge you overcame.':'Aisi challenge ke baare mein batayein jise aapne overcome kiya.','How do you prioritize your work?':'Apne kaam ki priority aap kaise set karte hain?','What questions do you have for us?':'Aap humse kya questions poochhna chahenge?','How do you handle constructive criticism?':'Aap constructive criticism ko kaise lete hain?','Describe your teamwork experience.':'Teamwork ka apna experience batayein.','What do you know about our company?':'Aap hamari company ke baare mein kya jaante hain?','Why should we hire you over other candidates?':'Baaki candidates ke bajay hum aapko kyun choose karein?'
};
Object.assign(hindiCopy, {
  'CAREERREADY · DASHBOARD':'CAREERREADY · डैशबोर्ड','KEEP BUILDING, ONE STEP AT A TIME':'एक-एक कदम आगे बढ़ते रहें','RESUME DETAILS':'रिज़्यूमे विवरण','Details in your current draft':'आपके मौजूदा ड्राफ्ट का विवरण','INTERVIEW TRACKS':'इंटरव्यू श्रेणियाँ','Roles to practice for':'अभ्यास के लिए भूमिकाएँ','YOUR NEXT STEP':'आपका अगला कदम','YOUR TOOLS':'आपके टूल','Choose where to begin.':'शुरुआत के लिए चुनें।','Watch the walkthrough':'गाइड देखें','Build your resume':'अपना रिज़्यूमे बनाएँ','Bring your education, skills, and projects together in a clear, shareable draft.':'अपनी पढ़ाई, कौशल और प्रोजेक्ट को एक साफ़, साझा करने योग्य ड्राफ्ट में जोड़ें।','Improve an existing resume':'मौजूदा रिज़्यूमे सुधारें','Upload a resume, find gaps, strengthen wording, and save a polished draft as PDF.':'रिज़्यूमे अपलोड करें, कमियाँ पहचानें, भाषा सुधारें और बेहतर ड्राफ्ट PDF में सेव करें।','Photo, text, and file review':'फोटो, टेक्स्ट और फ़ाइल की समीक्षा','Practice an interview':'इंटरव्यू का अभ्यास करें','Choose a role, answer a realistic question, and review helpful prompts.':'भूमिका चुनें, असली जैसा सवाल हल करें और सुझाव देखें।','Private practice preview':'निजी अभ्यास प्रीव्यू','Open AI Analysis':'AI Analysis खोलें','Start Mock Interview':'Mock Interview शुरू करें','Open Resume Builder':'Resume Builder खोलें','WORKSPACE':'कार्यक्षेत्र','CAREERREADY MEMBER':'CAREERREADY सदस्य','OVERALL SCORE':'कुल स्कोर','TODAY’S SCORE':'आज का स्कोर','DAYS ACTIVE':'सक्रिय दिन','day':'दिन','days':'दिन','Days you have opened CareerReady in this browser.':'इस ब्राउज़र में आपने जितने दिन CareerReady खोला।','Average across practice answers':'अभ्यास के जवाबों का औसत','Your first scored answer will appear here.':'पहले स्कोर वाला जवाब यहाँ दिखेगा।','No answers scored today yet.':'आज किसी जवाब का स्कोर नहीं हुआ।','Average of today’s practice answers.':'आज के अभ्यास जवाबों का औसत।','LAST 7 DAYS':'पिछले 7 दिन','Your score trend':'आपके स्कोर का रुझान','answer':'जवाब','answers':'जवाब','no score':'कोई स्कोर नहीं','Submit a Mock Interview answer to start your score history.':'स्कोर हिस्ट्री शुरू करने के लिए Mock Interview का जवाब दें।','Daily averages from your submitted Mock Interview practice answers.':'Mock Interview अभ्यास जवाबों का रोज़ का औसत।','YOUR CAREERREADY LEVEL':'आपका CareerReady स्तर','Your level grows as your average interview practice score improves.':'इंटरव्यू अभ्यास का औसत स्कोर बढ़ने पर आपका स्तर बढ़ेगा।','Overall average':'कुल औसत','Not scored yet':'अभी स्कोर नहीं हुआ','Top level reached':'सबसे ऊँचा स्तर','Next:':'अगला:','at':'पर','Score bands: Beginner → Learner → Developing → Advanced → Pro.':'स्कोर स्तर: Beginner → Learner → Developing → Advanced → Pro.','Your progress is saved in this browser on this device.':'आपकी प्रगति इसी डिवाइस के ब्राउज़र में सेव होती है।','Beginner':'शुरुआती','Learner':'सीखने वाला','Developing':'विकसित होता हुआ','Advanced':'उन्नत','Pro':'प्रो','Tell me about yourself.':'अपने बारे में बताइए।','What is CareerReady?':'CareerReady क्या है?','CareerReady is a student-focused career preparation preview with separate pages for Resume Builder, AI Analysis, and Mock Interview.':'CareerReady छात्रों के लिए करियर तैयारी प्रीव्यू है। इसमें Resume Builder, AI Analysis और Mock Interview के अलग पेज हैं।','How do I start using a tool?':'टूल इस्तेमाल करना कैसे शुरू करूँ?','Go to the Toolkit cards on Home and choose Open Resume Builder, Open AI Analysis, or Open Mock Interview. Each opens on its own page, with Home and Dashboard buttons at the top.':'Home पर Toolkit कार्ड से Resume Builder, AI Analysis या Mock Interview खोलें। हर टूल अलग पेज पर खुलेगा और ऊपर Home व Dashboard बटन होंगे।','Can AI Analysis make my resume perfect?':'क्या AI Analysis मेरा रिज़्यूमे परफेक्ट बना सकता है?','It checks common resume sections and wording, then gives editable suggestions. Review every change and keep only details that are true to your experience. Live Gemini analysis is not connected in this preview.':'यह आम रिज़्यूमे सेक्शन और भाषा जाँचकर संपादित करने योग्य सुझाव देता है। हर बदलाव जाँचें और सिर्फ़ अपने असली अनुभव की जानकारी रखें। इस प्रीव्यू में Gemini Analysis जुड़ा नहीं है।','Can I upload a PDF, Word file, or resume photo?':'क्या PDF, Word फ़ाइल या रिज़्यूमे फोटो अपलोड कर सकता हूँ?','You can select those files or use the camera. This browser preview may not extract text from PDF or Word files, and photo text detection depends on browser support. If text does not appear, copy it into the resume box.':'आप फ़ाइल चुन सकते हैं या कैमरा इस्तेमाल कर सकते हैं। यह प्रीव्यू PDF/Word से टेक्स्ट न निकाल पाए; फोटो टेक्स्ट की सुविधा ब्राउज़र पर निर्भर है। टेक्स्ट न दिखे तो उसे रिज़्यूमे बॉक्स में कॉपी करें।','How do I save my resume as a PDF?':'रिज़्यूमे PDF में कैसे सेव करूँ?','Choose Save as PDF in Resume Builder or AI Analysis. When the browser print window opens, select Save as PDF as the printer or destination.':'Resume Builder या AI Analysis में Save as PDF चुनें। ब्राउज़र की प्रिंट विंडो में Save as PDF को प्रिंटर या डेस्टिनेशन चुनें।','Are interview scores and feedback official ratings?':'क्या इंटरव्यू स्कोर और सुझाव आधिकारिक रेटिंग हैं?','No. They are practice prompts based on answer structure and detail. They are not recruiter evaluations or hiring predictions.':'नहीं। ये जवाब की बनावट और जानकारी पर आधारित अभ्यास सुझाव हैं, भर्ती करने वाले की रेटिंग या नौकरी की भविष्यवाणी नहीं।','How does the rating and suggestion form work?':'रेटिंग और सुझाव फ़ॉर्म कैसे काम करता है?','Feedback can be rated with stars and a comment, then saved to the CareerReady project database. Please leave out private information.':'पहला रिज़्यूमे सेव या समीक्षा करने अथवा जवाब समीक्षा के बाद आप अनुभव को रेट कर सकते हैं और नया फीचर सुझा सकते हैं। इस प्रीव्यू में राय सिर्फ़ ब्राउज़र में सेव होती है, सर्वर पर नहीं भेजी जाती।','Create your account':'अपना अकाउंट बनाएँ','Welcome back':'वापस स्वागत है','Keep your career preparation organized.':'अपनी करियर तैयारी को व्यवस्थित रखें।','Continue your CareerReady journey.':'CareerReady का सफ़र जारी रखें।','Full name':'पूरा नाम','Email address':'ईमेल पता','Password':'पासवर्ड','Enter your name':'अपना नाम लिखें','Enter your email':'अपना ईमेल लिखें','At least 8 characters':'कम से कम 8 अक्षर','Create account':'अकाउंट बनाएँ','Log in':'लॉग इन','Sign up':'साइन अप','Logging in…':'लॉग इन हो रहा है…','Creating account…':'अकाउंट बन रहा है…','Log out':'लॉग आउट','Signed in as':'लॉग इन हैं','Account setup needed':'अकाउंट सेटअप चाहिए','Add your Supabase URL and public key to the project .env file, then restart the app.':'प्रोजेक्ट की .env फ़ाइल में Supabase URL और public key जोड़ें, फिर ऐप दोबारा शुरू करें।','Check your email to confirm your account, then log in.':'अकाउंट कन्फर्म करने के लिए ईमेल देखें, फिर लॉग इन करें।','Account ready. You are now signed in.':'अकाउंट तैयार है। आप लॉग इन हो गए हैं।','Invalid email or password. Please try again.':'ईमेल या पासवर्ड सही नहीं है। फिर कोशिश करें।','This email is already registered. Try logging in.':'यह ईमेल पहले से रजिस्टर्ड है। लॉग इन करें।','Something went wrong. Please try again.':'कुछ गड़बड़ हुई। फिर कोशिश करें।','Your name is required.':'अपना नाम भरें।','Enter a valid email address.':'सही ईमेल पता लिखें।','Use a password with at least 8 characters.':'कम से कम 8 अक्षर का पासवर्ड रखें।','Account access is hosted in your Supabase project.':'अकाउंट एक्सेस आपके Supabase प्रोजेक्ट पर होस्ट होता है।','This app is not connected to Supabase yet.':'यह ऐप अभी Supabase से कनेक्ट नहीं है।','Continue exploring':'देखना जारी रखें','Account action':'अकाउंट विकल्प','Close account dialog':'अकाउंट डायलॉग बंद करें'
});
Object.assign(hinglishCopy, {
  'Software Developer':'Software Developer','Data Analyst':'Data Analyst','Product Designer':'Product Designer','General / Fresher':'General / Fresher','HR Interview':'HR Interview',
  'KEEP BUILDING, ONE STEP AT A TIME':'Step by step aage badhte raho','RESUME DETAILS':'RESUME DETAILS','Details in your current draft':'Current draft ki details','INTERVIEW TRACKS':'INTERVIEW CATEGORIES','Roles to practice for':'Practice ke liye roles','YOUR NEXT STEP':'Aapka agla step','YOUR TOOLS':'Aapke tools','Choose where to begin.':'Shuru karne ke liye choose karo.','Watch the walkthrough':'Walkthrough dekho','Build your resume':'Apna resume banao','Bring your education, skills, and projects together in a clear, shareable draft.':'Education, skills aur projects ko ek clear, shareable draft mein jodo.','Improve an existing resume':'Existing resume improve karo','Upload a resume, find gaps, strengthen wording, and save a polished draft as PDF.':'Resume upload karo, gaps dhoondo, wording strong karo aur polished draft PDF mein save karo.','Photo, text, and file review':'Photo, text aur file review','Practice an interview':'Interview practice karo','Choose a role, answer a realistic question, and review helpful prompts.':'Role choose karo, realistic question ka jawab do aur useful prompts dekho.','Private practice preview':'Private practice preview','Start Mock Interview':'Mock Interview shuru karo','WORKSPACE':'WORKSPACE','CAREERREADY MEMBER':'CAREERREADY MEMBER','OVERALL SCORE':'OVERALL SCORE','TODAY’S SCORE':'AAJ KA SCORE','DAYS ACTIVE':'ACTIVE DAYS','day':'din','days':'din','Days you have opened CareerReady in this browser.':'Is browser par jitne din CareerReady khola.','Your first scored answer will appear here.':'Pehle scored answer ka result yahan dikhega.','No answers scored today yet.':'Aaj abhi kisi answer ka score nahi hua.','Average of today’s practice answers.':'Aaj ke practice answers ka average.','LAST 7 DAYS':'PICHLE 7 DIN','Your score trend':'Aapke score ka trend','answer':'answer','answers':'answers','no score':'score nahi hua','Submit a Mock Interview answer to start your score history.':'Score history shuru karne ke liye Mock Interview ka answer submit karo.','Daily averages from your submitted Mock Interview practice answers.':'Mock Interview practice answers ka daily average.','YOUR CAREERREADY LEVEL':'AAPKA CAREERREADY LEVEL','Your level grows as your average interview practice score improves.':'Interview practice ka average score badhega toh level bhi badhega.','Overall average':'Overall average','Not scored yet':'Abhi score nahi hua','Top level reached':'Top level par ho','Next:':'Agla:','at':'par','Score bands: Beginner → Learner → Developing → Advanced → Pro.':'Score levels: Beginner → Learner → Developing → Advanced → Pro.','Your progress is saved in this browser on this device.':'Aapki progress isi device ke browser mein save hoti hai.','Beginner':'Beginner','Learner':'Learner','Developing':'Developing','Advanced':'Advanced','Pro':'Pro','What is CareerReady?':'CareerReady kya hai?','CareerReady is a student-focused career preparation preview with separate pages for Resume Builder, AI Analysis, and Mock Interview.':'CareerReady students ke liye career preparation preview hai. Resume Builder, AI Analysis aur Mock Interview ke alag pages hain.','How do I start using a tool?':'Tool use karna kaise shuru karun?','Go to the Toolkit cards on Home and choose Open Resume Builder, Open AI Analysis, or Open Mock Interview. Each opens on its own page, with Home and Dashboard buttons at the top.':'Home par Toolkit cards se Resume Builder, AI Analysis ya Mock Interview kholo. Har tool alag page par khulega, upar Home aur Dashboard buttons ke saath.','Can AI Analysis make my resume perfect?':'Kya AI Analysis mera resume perfect bana sakta hai?','It checks common resume sections and wording, then gives editable suggestions. Review every change and keep only details that are true to your experience. Live Gemini analysis is not connected in this preview.':'Yeh common resume sections aur wording check karke editable suggestions deta hai. Har change review karo aur sirf apna real experience rakho. Is preview mein live Gemini Analysis connected nahi hai.','Can I upload a PDF, Word file, or resume photo?':'Kya PDF, Word file ya resume photo upload kar sakta hoon?','You can select those files or use the camera. This browser preview may not extract text from PDF or Word files, and photo text detection depends on browser support. If text does not appear, copy it into the resume box.':'Files select karo ya camera use karo. Ho sakta hai yeh preview PDF/Word se text na nikaale; photo text browser support par depend karta hai. Text na aaye toh resume box mein paste karo.','How do I save my resume as a PDF?':'Resume ko PDF mein kaise save karun?','Choose Save as PDF in Resume Builder or AI Analysis. When the browser print window opens, select Save as PDF as the printer or destination.':'Resume Builder ya AI Analysis mein Save as PDF choose karo. Print window khule toh destination mein Save as PDF select karo.','Are interview scores and feedback official ratings?':'Kya interview score official rating hota hai?','No. They are practice prompts based on answer structure and detail. They are not recruiter evaluations or hiring predictions.':'Nahi. Yeh answer ke structure aur details par based practice feedback hai, recruiter rating ya hiring prediction nahi.','How does the rating and suggestion form work?':'Rating aur suggestion form kaise kaam karta hai?','After your first resume save, resume review, or interview answer review, you can rate the experience and suggest what to add next. In this preview, feedback is saved only in your browser and is not sent to a server.':'Pehla resume save/review ya interview answer review karne ke baad experience rate karo aur naya feature suggest karo. Is preview mein feedback browser mein hi save hota hai, server par nahi bheja jata.','Create your account':'Apna account banao','Welcome back':'Wapas swagat hai','Keep your career preparation organized.':'Apni career preparation ko organized rakho.','Continue your CareerReady journey.':'CareerReady ka journey continue karo.','Full name':'Poora naam','Password':'Password','Enter your name':'Apna naam likho','Enter your email':'Apna email likho','At least 8 characters':'Kam se kam 8 characters','Create account':'Account banao','Log in':'Log in','Sign up':'Sign up','Logging in…':'Log in ho raha hai…','Creating account…':'Account ban raha hai…','Log out':'Log out','Signed in as':'Signed in as','Account setup needed':'Account setup chahiye','Add your Supabase URL and public key to the project .env file, then restart the app.':'Project ki .env file mein Supabase URL aur public key add karke app restart karo.','Check your email to confirm your account, then log in.':'Account confirm karne ke liye email check karo, phir log in karo.','Account ready. You are now signed in.':'Account ready hai. Ab aap signed in ho.','Invalid email or password. Please try again.':'Email ya password sahi nahi hai. Dobara try karo.','This email is already registered. Try logging in.':'Yeh email pehle se registered hai. Log in karo.','Something went wrong. Please try again.':'Kuch issue aaya. Dobara try karo.','Your name is required.':'Apna naam bharo.','Enter a valid email address.':'Valid email address likho.','Use a password with at least 8 characters.':'Kam se kam 8 characters ka password rakho.','Account access is hosted in your Supabase project.':'Account access aapke Supabase project par host hoga.','This app is not connected to Supabase yet.':'Yeh app abhi Supabase se connect nahi hai.','Continue exploring':'Explore karte raho','Account action':'Account action','Close account dialog':'Account dialog band karo','Strong answer':'Strong answer','Good progress':'Achchi progress','Developing answer':'Answer develop ho raha hai','Needs more detail':'Thodi aur detail chahiye','Specific example':'Specific example','Your action':'Aapka action','Result or evidence':'Result ya evidence','Learning and growth':'Learning aur growth','Clear detail':'Clear details','Add a short situation or goal.':'Chhoti situation ya goal add karo.','Say what you personally did.':'Aapne khud kya kiya, woh batao.','Explain the result or evidence.':'Result ya evidence samjhao.','Finish with what you learned.':'Aapne kya seekha, usse finish karo.','e.g. Alex Morgan':'Jaise: Alex Morgan','you@example.com':'you@example.com','e.g. Information Technology student':'Jaise: IT student','What do you bring to a team?':'Team mein kya contribute karoge?','Degree, institution, year':'Degree, college, year','React, Python, SQL':'React, Python, SQL','What you built and what it does':'Kya banaya aur woh kya karta hai','Paste your current resume here. Include headings, skills, projects, and experience so the review can spot what is missing…':'Apna current resume yahan paste karo. Headings, skills, projects aur experience add karo taaki missing cheezein pata chale…','QUICK PRODUCT FEEDBACK':'QUICK PRODUCT FEEDBACK','Rate CareerReady from 1 to 5':'CareerReady ko 1 se 5 rate karo','Tell us the next feature you would like…':'Agla kaunsa feature chahiye, batao…','Your feedback helps us make CareerReady more useful.':'Aapki feedback se CareerReady aur useful hoga.','What worked well, or what felt confusing?':'Kya achcha laga, ya kya confusing laga?','Voice playback is unavailable in this browser. You can still read and answer the question.':'Is browser mein voice playback available nahi hai. Question padhkar answer de sakte ho.','Speech-to-text is unavailable here. Type your answer in the box instead.':'Yahan speech-to-text available nahi hai. Answer box mein type karo.','Could not start the microphone. You can type your answer instead.':'Mic start nahi hua. Answer type kar sakte ho.','Microphone input stopped. Check microphone permission or type your answer.':'Mic ruk gaya. Permission check karo ya answer type karo.','Answer captured. Review the text before submitting.':'Answer capture hua. Submit se pehle text check karo.','Listening… speak your answer now.':'Sun raha hoon… ab answer bolo.','Say or type an answer before reviewing it.':'Review se pehle answer bolo ya type karo.','Using the closest voice installed in this browser; voice gender labels vary by device.':'Browser par available closest voice use ho rahi hai; voice gender device ke hisaab se alag ho sakta hai.'
});
Object.assign(hindiCopy, {
  'Everything you need':'आगे बढ़ने के लिए ज़रूरी सब कुछ','move forward.':'आगे बढ़ें।','From the first draft to the interview room, build momentum one step at a time.':'पहले ड्राफ्ट से इंटरव्यू तक, हर कदम पर अपनी तैयारी बेहतर करें।','to':'के लिए','Resume Builder':'रिज़्यूमे बिल्डर','Interview Practice':'इंटरव्यू अभ्यास','Add your headline':'अपना परिचय जोड़ें','Student workspace':'छात्र कार्यक्षेत्र','STUDENT WORKSPACE':'छात्र कार्यक्षेत्र','Your profile':'आपकी प्रोफ़ाइल','Career preparation learner':'करियर तैयारी सीखने वाला','of 7 details added':'में से विवरण जोड़े गए','scored':'स्कोर हुए','MISTAKES IN YOUR SENTENCE':'आपके वाक्य में सुधार','Improve the exact line':'इसी वाक्य को बेहतर बनाएँ','YOUR ORIGINAL LINE':'आपका मौजूदा वाक्य','STRONGER, MORE SPECIFIC VERSION':'ज़्यादा स्पष्ट और मज़बूत वाक्य','Replace a vague phrase with a concrete deliverable.':'अस्पष्ट शब्दों की जगह साफ़ काम का नाम बताएँ।','Show what you personally contributed.':'आपने खुद क्या योगदान दिया, यह साफ़ बताएँ।','Replace a broad claim with a specific responsibility.':'बड़े दावे की जगह अपनी खास ज़िम्मेदारी बताएँ।','Show your skill through a clear action.':'अपने कौशल को किसी साफ़ काम से दिखाएँ।','Explain how you worked with the team.':'बताएँ कि आपने टीम के साथ कैसे काम किया।','Replace a general trait with evidence.':'सामान्य गुण की जगह उसका प्रमाण दें।','Remove filler and make the point specific.':'फालतू शब्द हटाकर बात को खास बनाएँ।','Name the thing you personally completed.':'बताएँ कि आपने खुद कौन-सा काम पूरा किया।','Add a specific detail to make this sentence memorable.':'इस वाक्य को यादगार बनाने के लिए एक खास जानकारी जोड़ें।','Use this example as a guide. Keep only facts that match your own experience.':'इस उदाहरण को तरीका समझने के लिए देखें। सिर्फ़ वही बातें रखें जो आपके अनुभव से मेल खाती हैं।','Sign up / Log in':'साइन अप / लॉग इन'
});
Object.assign(hinglishCopy, {
  'Everything you need':'Aage badhne ke liye sab kuch','move forward.':'Aage badho.','From the first draft to the interview room, build momentum one step at a time.':'Pehle draft se interview tak, har step par apni preparation better karo.','Resume Builder':'Resume Builder','Interview Practice':'Interview Practice','Add your headline':'Apna intro add karo','Student workspace':'Student workspace','STUDENT WORKSPACE':'STUDENT WORKSPACE','Your profile':'Aapki profile','Career preparation learner':'Career preparation learner','of 7 details added':'mein se details add hui','scored':'scored','MISTAKES IN YOUR SENTENCE':'AAPKE SENTENCE MEIN IMPROVEMENTS','Improve the exact line':'Isi line ko better banao','YOUR ORIGINAL LINE':'AAPKA ORIGINAL SENTENCE','STRONGER, MORE SPECIFIC VERSION':'STRONGER AUR SPECIFIC SENTENCE','Replace a vague phrase with a concrete deliverable.':'Vague phrase ki jagah clear deliverable batao.','Show what you personally contributed.':'Aapne khud kya contribution diya, woh dikhao.','Replace a broad claim with a specific responsibility.':'Broad claim ki jagah specific responsibility batao.','Show your skill through a clear action.':'Skill ko ek clear action ke through dikhao.','Explain how you worked with the team.':'Team ke saath kaise kaam kiya, samjhao.','Replace a general trait with evidence.':'General quality ki jagah uska evidence do.','Remove filler and make the point specific.':'Filler hatao aur baat specific rakho.','Name the thing you personally completed.':'Aapne personally kya complete kiya, woh batao.','Add a specific detail to make this sentence memorable.':'Sentence yaad rehne layak banane ke liye ek specific detail add karo.','Use this example as a guide. Keep only facts that match your own experience.':'Is example ka structure dekho aur sirf apne real experience wali details rakho.','Sign up / Log in':'Sign up / Log in'
});
Object.assign(hindiCopy, {
  '01 / ADD YOUR RESUME':'01 / अपना रिज़्यूमे जोड़ें','Camera preview of resume':'रिज़्यूमे का कैमरा प्रीव्यू','Cancel':'रद्द करें','Capture page':'पन्ने की फोटो लें','CAREERREADY REVIEW':'CAREERREADY समीक्षा','Close feedback':'राय बंद करें','Describe the situation, what you did, and what happened…':'स्थिति बताएँ, आपने क्या किया और क्या नतीजा निकला…','details added':'विवरण जोड़े गए','Interview answer feedback':'इंटरव्यू जवाब पर राय','Keep this structure and make your result as specific as you can.':'इसी बनावट को रखें और नतीजे को जितना हो सके स्पष्ट बताएँ।','Quick checks for completeness, action language, and evidence of results.':'पूरेपन, काम बताने वाली भाषा और नतीजों के प्रमाण की त्वरित जाँच।','Resume photo preview':'रिज़्यूमे फोटो प्रीव्यू','Voice narration unavailable':'वॉइस नैरेशन उपलब्ध नहीं','Your file stays in this browser preview.':'आपकी फ़ाइल इसी ब्राउज़र प्रीव्यू में रहती है।','I planned…':'मैंने योजना बनाई…','I built…':'मैंने बनाया…','I coordinated…':'मैंने समन्वय किया…','As a result…':'इसके नतीजे में…','This helped…':'इससे मदद मिली…','I learned…':'मैंने सीखा…','Next time I would…':'अगली बार मैं…','MISTAKES IN YOUR SENTENCE':'आपके वाक्य में सुधार','Improve the exact line':'इसी वाक्य को बेहतर बनाएँ','YOUR ORIGINAL LINE':'आपका मौजूदा वाक्य','STRONGER, MORE SPECIFIC VERSION':'ज़्यादा स्पष्ट और मज़बूत वाक्य','Replace a vague phrase with a concrete deliverable.':'अस्पष्ट शब्दों की जगह साफ़ काम का नाम बताएँ।','Show what you personally contributed.':'आपने खुद क्या योगदान दिया, यह साफ़ बताएँ।','Replace a broad claim with a specific responsibility.':'बड़े दावे की जगह अपनी खास ज़िम्मेदारी बताएँ।','Show your skill through a clear action.':'अपने कौशल को किसी साफ़ काम से दिखाएँ।','Explain how you worked with the team.':'बताएँ कि आपने टीम के साथ कैसे काम किया।','Replace a general trait with evidence.':'सामान्य गुण की जगह उसका प्रमाण दें।','Remove filler and make the point specific.':'फालतू शब्द हटाकर बात को खास बनाएँ।','Name the thing you personally completed.':'बताएँ कि आपने खुद कौन-सा काम पूरा किया।','Add a specific detail to make this sentence memorable.':'इस वाक्य को यादगार बनाने के लिए एक खास जानकारी जोड़ें।','Use this example as a guide. Keep only facts that match your own experience.':'इस उदाहरण को तरीका समझने के लिए देखें। सिर्फ़ वही बातें रखें जो आपके अनुभव से मेल खाती हैं।'
});
Object.assign(hinglishCopy, {
  '01 / ADD YOUR RESUME':'01 / APNA RESUME ADD KARO','Camera preview of resume':'Resume ka camera preview','Cancel':'Cancel','Capture page':'Page ka photo lo','CAREERREADY REVIEW':'CAREERREADY REVIEW','Close feedback':'Feedback band karo','Describe the situation, what you did, and what happened…':'Situation batao, aapne kya kiya aur result kya aaya…','details added':'details add hui','Interview answer feedback':'Interview answer feedback','Keep this structure and make your result as specific as you can.':'Structure same rakho aur result ko jitna ho sake specific banao.','Quick checks for completeness, action language, and evidence of results.':'Completeness, action words aur result ke proof ki quick check.','Resume photo preview':'Resume photo preview','Voice narration unavailable':'Voice narration available nahi hai','Your file stays in this browser preview.':'Aapki file isi browser preview mein rahegi.','I planned…':'Maine plan kiya…','I built…':'Maine banaya…','I coordinated…':'Maine coordinate kiya…','As a result…':'Iske result mein…','This helped…':'Isse help mili…','I learned…':'Maine seekha…','Next time I would…':'Next time main…'
});
Object.assign(hindiCopy, {
  'Answer captured. Review the text before submitting.':'जवाब दर्ज हो गया। भेजने से पहले टेक्स्ट जाँच लें।','Could not start the microphone. You can type your answer instead.':'माइक्रोफ़ोन शुरू नहीं हो पाया। आप जवाब टाइप कर सकते हैं।','Listening… speak your answer now.':'सुन रहा है… अब अपना जवाब बोलें।','Microphone input stopped. Check microphone permission or type your answer.':'माइक्रोफ़ोन बंद हो गया। अनुमति जाँचें या जवाब टाइप करें।','Say or type an answer before reviewing it.':'समीक्षा से पहले जवाब बोलें या टाइप करें।','Speech-to-text is unavailable here. Type your answer in the box instead.':'इस ब्राउज़र में बोलकर लिखने की सुविधा नहीं है। नीचे जवाब टाइप करें।','Using the closest voice installed in this browser; voice gender labels vary by device.':'इस डिवाइस में उपलब्ध सबसे मिलती-जुलती आवाज़ चल रही है; आवाज़ का प्रकार ब्राउज़र पर निर्भर है।','Voice playback is unavailable in this browser. You can still read and answer the question.':'इस ब्राउज़र में आवाज़ उपलब्ध नहीं है। आप सवाल पढ़कर जवाब दे सकते हैं।','Average across practice answers':'अभ्यास के जवाबों का औसत','CAREERREADY · RESUME REVIEW':'CAREERREADY · रिज़्यूमे समीक्षा','IN-PAGE VIDEO GUIDE · 20 SECONDS':'पेज पर वीडियो गाइड · 20 सेकंड','RESUME REVIEW STUDIO':'रिज़्यूमे समीक्षा स्टूडियो','Your name':'आपका नाम'
});
Object.assign(hinglishCopy, {
  'Average across practice answers':'Practice answers ka average','CAREERREADY · RESUME REVIEW':'CAREERREADY · RESUME REVIEW','IN-PAGE VIDEO GUIDE · 20 SECONDS':'PAGE KE ANDAR VIDEO GUIDE · 20 SECONDS','Play the walkthrough':'Walkthrough chalao','RESUME REVIEW STUDIO':'RESUME REVIEW STUDIO','STEP':'STEP','STRUCTURE SCORE':'STRUCTURE SCORE','We review the text you provide. Photo text detection depends on browser support.':'Hum aapke diye text ko review karte hain. Photo se text nikalna browser support par depend karta hai.','Your name':'Aapka naam'
});
Object.assign(hindiCopy, {"Tell me about yourself.":"अपने बारे में बताइए।","What is your biggest achievement so far?":"अब तक आपकी सबसे बड़ी उपलब्धि क्या रही है?","How did you hear about this position?":"आपको इस पद के बारे में कैसे पता चला?","Why did you leave your last job?":"आपने अपनी पिछली नौकरी क्यों छोड़ी?","What is your greatest professional failure and what did you learn from it?":"आपकी सबसे बड़ी पेशेवर असफलता क्या रही और आपने उससे क्या सीखा?","How do you handle a tight deadline?":"कम समय-सीमा में आप काम कैसे संभालते हैं?","Describe a situation where you had to solve a difficult problem.":"ऐसी स्थिति बताइए जब आपको किसी कठिन समस्या का समाधान करना पड़ा।","Are you willing to work overtime or on weekends?":"क्या आप ओवरटाइम या सप्ताहांत में काम करने के लिए तैयार हैं?","What skills can you bring to this company that other candidates can't?":"आप इस कंपनी में ऐसे कौन-से कौशल ला सकते हैं जो दूसरे उम्मीदवार नहीं ला पाएँगे?","How do you deal with a difficult boss or colleague?":"आप किसी कठिन बॉस या सहकर्मी से कैसे निपटते हैं?","What would your previous manager say about you?":"आपके पिछले मैनेजर आपके बारे में क्या कहेंगे?","What are you most proud of in your career?":"आपको अपने करियर में किस बात पर सबसे ज़्यादा गर्व है?","How do you manage time when you have multiple tasks?":"कई काम होने पर आप अपना समय कैसे व्यवस्थित करते हैं?","Tell me about a time you showed leadership.":"ऐसी घटना बताइए जब आपने नेतृत्व दिखाया।","What is your approach to working with a team you don't know well?":"जिस टीम को आप अच्छी तरह नहीं जानते, उसके साथ काम करने का आपका तरीका क्या है?","Have you ever disagreed with a company policy? How did you handle it?":"क्या आपने कभी कंपनी की किसी नीति से असहमति जताई है? आपने उसे कैसे संभाला?","What are you passionate about outside of work?":"काम के बाहर आपकी किस चीज़ में रुचि है?","How do you ensure quality in your work?":"आप अपने काम की गुणवत्ता कैसे सुनिश्चित करते हैं?","Describe a time you had to adapt to a big change at work.":"काम में किसी बड़े बदलाव के अनुसार खुद को ढालने का कोई अनुभव बताइए।","What do you think makes a good manager?":"आपके विचार में एक अच्छा मैनेजर कैसा होता है?","How do you keep yourself motivated when work is repetitive?":"दोहराए जाने वाले काम में आप खुद को प्रेरित कैसे रखते हैं?","If you could change one thing about your previous job, what would it be?":"अगर आप अपनी पिछली नौकरी में एक चीज़ बदल सकते, तो क्या बदलते?","Tell me about a time you went above and beyond for a customer/client.":"किसी ग्राहक की अपेक्षा से बढ़कर मदद करने का अनुभव बताइए।","How do you handle confidential information?":"आप गोपनीय जानकारी को कैसे संभालते हैं?","What is your biggest fear about this role?":"इस भूमिका को लेकर आपकी सबसे बड़ी चिंता क्या है?","Are you comfortable working independently with minimal supervision?":"क्या आप कम निगरानी में स्वतंत्र रूप से काम करने में सहज हैं?"});
Object.assign(hinglishCopy, {"Tell me about yourself.":"Apne baare mein batayein.","What is your biggest achievement so far?":"Ab tak aapki sabse badi achievement kya rahi hai?","How did you hear about this position?":"Aapko is position ke baare mein kaise pata chala?","Why did you leave your last job?":"Aapne apni pichhli job kyun chhodi?","What is your greatest professional failure and what did you learn from it?":"Aapki sabse badi professional failure kya thi, aur aapne usse kya seekha?","How do you handle a tight deadline?":"Tight deadline mein aap kaam kaise handle karte hain?","Describe a situation where you had to solve a difficult problem.":"Aisi situation batayein jab aapko kisi mushkil problem ka solution nikalna pada.","Are you willing to work overtime or on weekends?":"Kya aap overtime ya weekends par kaam karne ke liye taiyar hain?","What skills can you bring to this company that other candidates can't?":"Aap is company mein kaun se aise skills la sakte hain jo doosre candidates nahi la sakte?","How do you deal with a difficult boss or colleague?":"Aap difficult boss ya colleague ke saath kaise deal karte hain?","What would your previous manager say about you?":"Aapke previous manager aapke baare mein kya kahenge?","What are you most proud of in your career?":"Apne career mein aapko kis baat par sabse zyada garv hai?","How do you manage time when you have multiple tasks?":"Multiple tasks hone par aap apna time kaise manage karte hain?","Tell me about a time you showed leadership.":"Aisa waqt batayein jab aapne leadership dikhayi.","What is your approach to working with a team you don't know well?":"Aisi team ke saath kaam karne ka aapka approach kya hai jise aap achchhi tarah nahi jaante?","Have you ever disagreed with a company policy? How did you handle it?":"Kya aap kabhi company policy se disagree hue hain? Aapne use kaise handle kiya?","What are you passionate about outside of work?":"Work ke bahar aapko kis cheez ka junoon hai?","How do you ensure quality in your work?":"Aap apne kaam ki quality kaise ensure karte hain?","Describe a time you had to adapt to a big change at work.":"Work mein kisi bade change ke saath adapt karne ka apna experience batayein.","What do you think makes a good manager?":"Aapke hisaab se ek achchhe manager mein kya qualities honi chahiye?","How do you keep yourself motivated when work is repetitive?":"Repetitive kaam mein aap motivated kaise rehte hain?","If you could change one thing about your previous job, what would it be?":"Agar aap apni previous job mein ek cheez badal sakte, toh kya badalte?","Tell me about a time you went above and beyond for a customer/client.":"Client ya customer ke liye apni zimmedari se badhkar kuch karne ka experience batayein.","How do you handle confidential information?":"Aap confidential information ko kaise handle karte hain?","What is your biggest fear about this role?":"Is role ko lekar aapki sabse badi concern kya hai?","Are you comfortable working independently with minimal supervision?":"Kya aap minimum supervision ke saath independently kaam karne mein comfortable hain?"});
Object.assign(hinglishCopy, {"AI Interview Practice":"AI Interview Practice","Choose an interview question and answer by text.":"Interview question chuno aur text mein jawab do.","INTERVIEW CATEGORY":"INTERVIEW CATEGORY","Type your answer in English, Hindi, or Hinglish…":"Apna answer English, Hindi ya Hinglish mein type karo…","Type an answer before reviewing it.":"Review se pehle apna answer type karo.","CLEANED-UP ANSWER":"CLEANED-UP ANSWER","Text-only practice. The answer score is a local guide; only spacing and punctuation are cleaned up.":"Text-only practice. Score local guide hai; sirf spacing aur punctuation clean hote hain.","Practice interview questions and review your written answers.":"Interview questions practice karo aur likhe answers review karo.","Start interview practice":"Interview practice shuru karo.","Answer in English, Hindi, or Hinglish.":"English, Hindi ya Hinglish mein answer do."});
function localize(language, english) { return language === 'hi' ? hindiCopy[english] || english : language === 'hinglish' ? hinglishCopy[english] || english : english; }
const profileLevels = [
  { name: 'Beginner', threshold: 0 },
  { name: 'Learner', threshold: 3 },
  { name: 'Developing', threshold: 5 },
  { name: 'Advanced', threshold: 7 },
  { name: 'Pro', threshold: 9 },
];

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function readProfileProgress() {
  const empty = { activeDates: [], scoresByDay: {} };
  try {
    const saved = JSON.parse(window.localStorage.getItem(profileStorageKey) || '{}');
    const activeDates = Array.isArray(saved.activeDates) ? saved.activeDates.filter(value => typeof value === 'string') : [];
    const scoresByDay = saved.scoresByDay && typeof saved.scoresByDay === 'object' ? Object.fromEntries(Object.entries(saved.scoresByDay).map(([date, scores]) => [date, Array.isArray(scores) ? scores.filter(score => Number.isFinite(score) && score >= 0 && score <= 10) : []]).filter(([, scores]) => scores.length)) : {};
    return { activeDates: [...new Set([...activeDates, localDateKey()])].sort(), scoresByDay };
  } catch {
    return { ...empty, activeDates: [localDateKey()] };
  }
}

function averageScore(values) {
  return values.length ? values.reduce((sum, score) => sum + score, 0) / values.length : null;
}

const resumePhraseFixes = [
  { phrase: 'responsible for', replacement: 'Managed [specific responsibility]' },
  { phrase: 'worked on', replacement: 'Developed [specific deliverable]' },
  { phrase: 'helped with', replacement: 'Contributed to [specific task]' },
  { phrase: 'good at', replacement: 'Demonstrated strength in [skill] through [example]' },
  { phrase: 'hardworking', replacement: 'Delivered [result] through [specific action]' },
  { phrase: 'team player', replacement: 'Collaborated with [team] to achieve [shared outcome]' },
];

const commonTypos = [
  { wrong: 'experiance', right: 'experience' },
  { wrong: 'acheived', right: 'achieved' },
  { wrong: 'managment', right: 'management' },
  { wrong: 'responsiblities', right: 'responsibilities' },
  { wrong: 'recieve', right: 'receive' },
];

const analysisGuideSteps = [
  { title: 'Add your current resume', copy: 'Upload a resume file or photo, capture a clear page, or paste the resume text.', icon: Upload, narration: 'First, add the resume you already have. You can upload a file or photo, use your camera, or paste the text.' },
  { title: 'Spot gaps and mistakes', copy: 'Check contact details, sections, wording, spelling, and evidence of results.', icon: Target, narration: 'Next, review the structure checklist and fix missing sections, typos, and vague wording.' },
  { title: 'Strengthen your phrases', copy: 'Use precise action verbs and add only results you can honestly support.', icon: WandSparkles, narration: 'Choose better phrases that match what you actually did. Add real outcomes and numbers when you have them.' },
  { title: 'Edit and save as PDF', copy: 'Review the improved draft, replace bracketed prompts, and print it to PDF.', icon: Download, narration: 'Finally, edit the improved draft, replace every bracketed prompt with your true details, and save it as a PDF.' },
];

function reviewResumeText(text) {
  const checks = [
    { label: 'Contact details', passed: /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(text) || /(?:\+?\d[\d\s().-]{8,}\d)/.test(text) },
    { label: 'Profile summary', passed: /\b(summary|profile|objective|about me)\b/i.test(text) },
    { label: 'Education', passed: /\b(education|degree|university|college|b\.tech|bachelor|master)\b/i.test(text) },
    { label: 'Skills', passed: /\b(skills?|technologies|tools)\b/i.test(text) },
    { label: 'Projects or experience', passed: /\b(projects?|experience|employment|internship|work history)\b/i.test(text) },
    { label: 'Action verbs', passed: /\b(built|created|designed|developed|led|managed|analyzed|implemented|improved|launched|organized|tested|delivered|coordinated|reduced|increased|supported)\b/i.test(text) },
    { label: 'Results or measurable impact', passed: /\b(increased|reduced|improved|saved|grew|achieved|delivered|completed|resulted in|impact)\b/i.test(text) || /\b\d+(?:[.,]\d+)?\s?%\b/.test(text) },
  ];
  const phraseMatches = resumePhraseFixes.filter(item => new RegExp(item.phrase, 'i').test(text));
  const typoMatches = commonTypos.filter(item => new RegExp(`\\b${item.wrong}\\b`, 'i').test(text));
  const advice = checks.filter(item => !item.passed).map(item => ({
    'Contact details': 'Add a clear email address and phone number.',
    'Profile summary': 'Add a short 2–3 line summary tailored to the role.',
    'Education': 'Add your degree, institution, and expected or completed year.',
    'Skills': 'List role-relevant technical and transferable skills.',
    'Projects or experience': 'Include a project, internship, or work example and your contribution.',
    'Action verbs': 'Start bullets with precise verbs such as built, analyzed, designed, or coordinated.',
    'Results or measurable impact': 'Add a real result, scale, or number where you can support it.',
  }[item.label]));
  if (!phraseMatches.length) advice.push('Keep wording specific; replace general claims with evidence from your work.');
  return { score: Math.round((checks.filter(item => item.passed).length / checks.length) * 10), checks, phraseMatches, typoMatches, advice };
}

function readDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Unable to read this file.'));
    reader.readAsDataURL(file);
  });
}

async function extractPhotoText(dataUrl) {
  if (typeof window === 'undefined' || !window.TextDetector) return '';
  try {
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const detector = new window.TextDetector();
    const blocks = await detector.detect(image);
    return blocks.map(block => block.rawValue).filter(Boolean).join('\n');
  } catch {
    return '';
  }
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [currentUser, setCurrentUser] = useState(null);
  const [authName, setAuthName] = useState('');
  const [authSurname, setAuthSurname] = useState('');
  const [authDob, setAuthDob] = useState('');
  const [authMobile, setAuthMobile] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authStep, setAuthStep] = useState('form');
  const [authOtp, setAuthOtp] = useState('');
  const [authFactorId, setAuthFactorId] = useState('');
  const [authChallengeId, setAuthChallengeId] = useState('');
  const [pendingMfaUser, setPendingMfaUser] = useState(null);
  const [pendingMfaPhone, setPendingMfaPhone] = useState('');
  const authMfaStartingRef = useRef('');
  const [dashboardView, setDashboardView] = useState(() => window.location.hash === '#resume-builder' ? 'resume' : window.location.hash === '#mock-interview' ? 'interview' : window.location.hash === '#ai-analysis' ? 'analysis' : window.location.hash === '#voice-test' ? 'voice-test' : window.location.hash === '#my-profile' ? 'profile' : 'home');
  const [language, setLanguage] = useState(() => { try { const saved = window.localStorage.getItem(languageStorageKey); return saved === 'hi' || saved === 'hinglish' ? saved : 'en'; } catch { return 'en'; } });
  const t = value => localize(language, value);
  const [showProductFeedback, setShowProductFeedback] = useState(false);
  const [productRating, setProductRating] = useState(0);
  const [productFeedbackText, setProductFeedbackText] = useState('');
  const [featureRequestText, setFeatureRequestText] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [productFeedbackBusy, setProductFeedbackBusy] = useState(false);
  const [productFeedbackMessage, setProductFeedbackMessage] = useState('');
  const [productFeedbackMessageError, setProductFeedbackMessageError] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [walkthroughPlaying, setWalkthroughPlaying] = useState(false);
  const [walkthroughVoice, setWalkthroughVoice] = useState(true);
  const voiceAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
  const [role, setRole] = useState('Software Developer');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [profileProgress, setProfileProgress] = useState(() => readProfileProgress());
  const [name, setName] = useState('Alex Morgan');
  const [email, setEmail] = useState('alex.morgan@example.com');
  const [headline, setHeadline] = useState('Information Technology student');
  const [summary, setSummary] = useState('Curious IT student who enjoys building useful web experiences and learning new tools.');
  const [education, setEducation] = useState('B.Tech, Information Technology · 2023–2027');
  const [skills, setSkills] = useState('React · Python · SQL · Teamwork');
  const [project, setProject] = useState('Campus Connect — Built a student community portal with React and Firebase.');
  const [resumeSaved, setResumeSaved] = useState(false);
  const [analysisDraft, setAnalysisDraft] = useState('');
  const completeAuthenticatedUser = user => {
    setCurrentUser(user || null);
    if (user?.email) setEmail(user.email);
    const metadata = user?.user_metadata || {};
    const fullName = metadata.full_name || [metadata.first_name, metadata.last_name].filter(Boolean).join(' ');
    if (fullName) setName(fullName);
    setAuthOpen(false);
    setAuthStep('form');
    setAuthOtp('');
    setPendingMfaUser(null);
    authMfaStartingRef.current = '';
  };
  const beginPhoneVerification = async user => {
    if (!user || !supabase) { completeAuthenticatedUser(user); return; }
    if (authMfaStartingRef.current === user.id) return;
    authMfaStartingRef.current = user.id;
    setCurrentUser(null);
    setPendingMfaUser(user);
    setAuthOpen(true);
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const assurance = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance.error) throw assurance.error;
      if (assurance.data?.currentLevel === 'aal2') { completeAuthenticatedUser(user); return; }

      const listed = await supabase.auth.mfa.listFactors();
      if (listed.error) throw listed.error;
      const phoneFactors = listed.data?.phone || [];
      let factor = phoneFactors.find(item => item.status === 'verified');
      if (!factor) {
        const phone = String(user.user_metadata?.mobile_no || '').replace(/[ ()-]/g, '');
        if (!phone) { completeAuthenticatedUser(user); return; }
        if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) throw new Error('PHONE_PROFILE_INVALID');
        factor = phoneFactors.find(item => item.status === 'unverified' && item.phone === phone);
        if (!factor) {
          const enrolled = await supabase.auth.mfa.enroll({ factorType: 'phone', friendlyName: 'CareerReady SMS', phone });
          if (enrolled.error) throw enrolled.error;
          factor = enrolled.data;
        }
      }
      const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
      if (challenge.error) throw challenge.error;
      setAuthFactorId(factor.id);
      setAuthChallengeId(challenge.data.id);
      setPendingMfaPhone(factor.phone || user.user_metadata?.mobile_no || '');
      setAuthOtp('');
      setAuthStep('sms');
      setAuthMessage(language === 'hi' ? 'SMS से भेजा verification code डालें।' : language === 'hinglish' ? 'SMS se bheja verification code enter karein.' : 'Enter the verification code sent by SMS.');
    } catch {
      authMfaStartingRef.current = '';
      setAuthStep('form');
      setAuthMessage(language === 'hi' ? 'SMS verification शुरू नहीं हो सका। Supabase phone MFA और Twilio सेटिंग जाँचें।' : language === 'hinglish' ? 'SMS verification start nahi ho paya. Supabase phone MFA aur Twilio settings check karein.' : 'SMS verification could not start. Check Supabase phone MFA and Twilio settings.');
    } finally {
      setAuthBusy(false);
    }
  };
  const signupAge = birthDate => {
    if (!birthDate) return '';
    const birth = new Date(birthDate + 'T00:00:00');
    if (Number.isNaN(birth.getTime()) || birth > new Date()) return '';
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age -= 1;
    return age >= 0 && age <= 120 ? age : '';
  };
  useEffect(() => {
    try { window.localStorage.setItem(languageStorageKey, language); } catch { /* Language selection can stay in memory if storage is unavailable. */ }
  }, [language]);
  useEffect(() => {
    try { window.localStorage.setItem(profileStorageKey, JSON.stringify(profileProgress)); } catch { /* Storage may be unavailable in private browsing. */ }
  }, [profileProgress]);
  useEffect(() => {
    if (!supabaseConfigured || !supabase) return undefined;
    let active = true;
    const acceptSession = user => {
      if (!user) {
        authMfaStartingRef.current = '';
        setPendingMfaUser(null);
        setCurrentUser(null);
        return;
      }
      if (user.user_metadata?.mobile_no) {
        setCurrentUser(null);
        window.setTimeout(() => { if (active) void beginPhoneVerification(user); }, 0);
        return;
      }
      completeAuthenticatedUser(user);
    };
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (active) acceptSession(session?.user || null);
    }).catch(() => { if (active) setCurrentUser(null); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user || null;
      if (user?.user_metadata?.mobile_no) {
        setCurrentUser(null);
        window.setTimeout(() => { if (active) void beginPhoneVerification(user); }, 0);
      } else {
        setCurrentUser(user);
        if (user?.email) setEmail(user.email);
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    const syncDashboardRoute = () => {
      const hash = window.location.hash;
      const nextView = hash === '#resume-builder' ? 'resume' : hash === '#mock-interview' ? 'interview' : hash === '#ai-analysis' ? 'analysis' : hash === '#voice-test' ? 'voice-test' : hash === '#my-profile' ? 'profile' : 'home';
      const dashboardPage = hash === '#dashboard' || hash === '#my-profile' || hash === '#voice-test';
      const standaloneToolPage = hash === '#resume-builder' || hash === '#mock-interview' || hash === '#ai-analysis';
      const wasDashboardPage = document.body.classList.contains('dashboard-page');
      setDashboardView(nextView);
      document.body.classList.toggle('dashboard-page', dashboardPage);
      document.body.classList.toggle('standalone-tool-page', standaloneToolPage);
      if (dashboardPage || standaloneToolPage || wasDashboardPage) window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', syncDashboardRoute);
    window.addEventListener('popstate', syncDashboardRoute);
    syncDashboardRoute();
    return () => {
      window.removeEventListener('hashchange', syncDashboardRoute);
      window.removeEventListener('popstate', syncDashboardRoute);
    };
  }, []);
  useEffect(() => {
    if (!authOpen) return undefined;
    const closeOnEscape = event => { if (event.key === 'Escape') setAuthOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [authOpen]);
  useEffect(() => {
    if (!walkthroughPlaying) return undefined;
    const timer = window.setInterval(() => setWalkthroughStep(index => (index + 1) % walkthrough.length), 9000);
    return () => window.clearInterval(timer);
  }, [walkthroughPlaying]);
  useEffect(() => {
    const voice = window.speechSynthesis;
    if (!walkthroughPlaying || !walkthroughVoice || !voiceAvailable || !voice) {
      voice?.cancel();
      return undefined;
    }
    voice.cancel();
    const narration = new window.SpeechSynthesisUtterance(walkthrough[walkthroughStep].narration);
    narration.rate = 0.96;
    narration.pitch = 1;
    voice.speak(narration);
    return () => voice.cancel();
  }, [walkthroughPlaying, walkthroughVoice, walkthroughStep]);
  const activeWalkthrough = walkthrough[walkthroughStep];
  const WalkthroughIcon = activeWalkthrough.icon;
  const completion = [name, email, headline, summary, education, skills, project].filter(value => value.trim()).length;
  const initial = name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'AM';
  const todayKey = localDateKey();
  const allScores = Object.values(profileProgress.scoresByDay).flat();
  const todayScores = profileProgress.scoresByDay[todayKey] || [];
  const overallScore = averageScore(allScores) ?? 0;
  const todayScore = averageScore(todayScores);
  const currentLevelIndex = profileLevels.reduce((activeIndex, level, index) => overallScore >= level.threshold ? index : activeIndex, 0);
  const currentLevel = profileLevels[currentLevelIndex];
  const nextLevel = profileLevels[currentLevelIndex + 1] || null;
  const levelProgress = nextLevel ? Math.max(0, Math.min(100, ((overallScore - currentLevel.threshold) / (nextLevel.threshold - currentLevel.threshold)) * 100)) : 100;
  const weeklyScores = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = localDateKey(date);
    const scores = profileProgress.scoresByDay[key] || [];
    return { key, label: date.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short' }), average: averageScore(scores), count: scores.length };
  });
  const closeMenu = () => setMenuOpen(false);
  const openAuth = mode => { setAuthMode(mode); setAuthStep('form'); setAuthMessage(''); setAuthPassword(''); setAuthOtp(''); if (currentUser?.email) setAuthEmail(currentUser.email); setAuthOpen(true); closeMenu(); };
  const handleAuthSubmit = async event => {
    event.preventDefault();
    setAuthMessage('');
    if (!supabaseConfigured || !supabase) { setAuthMessage(t('This app is not connected to Supabase yet.')); return; }
    const normalizedEmail = authEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) { setAuthMessage(t('Enter a valid email address.')); return; }
    if (authPassword.length < 8) { setAuthMessage(t('Use a password with at least 8 characters.')); return; }

    let profile = null;
    if (authMode === 'signup') {
      const firstName = authName.trim();
      const surname = authSurname.trim();
      const birthDate = authDob.trim();
      const age = signupAge(birthDate);
      const mobile = authMobile.replace(/[ ()-]/g, '');
      if (!firstName || !surname) { setAuthMessage(language === 'hi' ? 'पहला नाम और उपनाम भरें।' : language === 'hinglish' ? 'First name aur surname dono bharein.' : 'Enter your first name and surname.'); return; }
      if (!birthDate || age === '' || age < 1) { setAuthMessage(language === 'hi' ? 'सही जन्मतिथि चुनें।' : language === 'hinglish' ? 'Valid date of birth choose karein.' : 'Enter a valid date of birth.'); return; }
      if (!/^\+[1-9][0-9]{7,14}$/.test(mobile)) { setAuthMessage(language === 'hi' ? 'मोबाइल नंबर country code के साथ लिखें, जैसे +91 98765 43210।' : language === 'hinglish' ? 'Mobile number country code ke saath likhein, jaise +91 98765 43210.' : 'Enter your mobile number with country code, such as +91 98765 43210.'); return; }
      profile = { first_name: firstName, last_name: surname, full_name: firstName + ' ' + surname, age, date_of_birth: birthDate, mobile_no: mobile };
    }

    setAuthBusy(true);
    try {
      const response = authMode === 'signup'
        ? await supabase.auth.signUp({ email: normalizedEmail, password: authPassword, options: { data: profile, emailRedirectTo: window.location.origin + window.location.pathname } })
        : await supabase.auth.signInWithPassword({ email: normalizedEmail, password: authPassword });
      if (response.error) throw response.error;
      setAuthPassword('');
      const user = response.data.user || response.data.session?.user || null;
      if (authMode === 'signup' && !response.data.session) {
        setAuthMessage(language === 'hi' ? 'ईमेल से अकाउंट कन्फर्म करें। उसके बाद SMS code से मोबाइल verify करें।' : language === 'hinglish' ? 'Email se account confirm karein, phir SMS code se mobile verify karein.' : 'Confirm your account from the email link, then verify your mobile with an SMS code.');
        return;
      }
      await beginPhoneVerification(user);
    } catch (error) {
      const message = String(error?.message || '').toLowerCase();
      setAuthMessage(message.includes('already registered') || message.includes('already been registered') ? t('This email is already registered. Try logging in.') : message.includes('invalid login') || message.includes('invalid email or password') ? t('Invalid email or password. Please try again.') : t('Something went wrong. Please try again.'));
    } finally {
      setAuthBusy(false);
    }
  };
  const handleAuthOtpSubmit = async event => {
    event.preventDefault();
    if (!supabase || !authFactorId || !authChallengeId) return;
    const code = authOtp.trim();
    if (!/^[0-9]{6,8}$/.test(code)) { setAuthMessage(language === 'hi' ? '6–8 अंकों का SMS code लिखें।' : language === 'hinglish' ? '6–8 digit ka SMS code likhein.' : 'Enter the 6–8 digit SMS code.'); return; }
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const verification = await supabase.auth.mfa.verify({ factorId: authFactorId, challengeId: authChallengeId, code });
      if (verification.error) throw verification.error;
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      completeAuthenticatedUser(data.session?.user || pendingMfaUser);
    } catch {
      setAuthMessage(language === 'hi' ? 'Code गलत या expire हो गया। फिर जाँचें या नया code भेजें।' : language === 'hinglish' ? 'Code galat ya expire ho gaya. Dobara check karein ya naya code bhejein.' : 'That code was incorrect or expired. Check it or request a new code.');
    } finally {
      setAuthBusy(false);
    }
  };
  const resendAuthOtp = async () => {
    if (!supabase || !authFactorId || authBusy) return;
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId: authFactorId });
      if (challenge.error) throw challenge.error;
      setAuthChallengeId(challenge.data.id);
      setAuthMessage(language === 'hi' ? 'नया SMS code भेजा गया।' : language === 'hinglish' ? 'Naya SMS code bhej diya.' : 'A new SMS code was sent.');
    } catch {
      setAuthMessage(language === 'hi' ? 'नया code नहीं भेजा जा सका। बाद में कोशिश करें।' : language === 'hinglish' ? 'Naya code nahi bhej paye. Baad mein try karein.' : 'Could not resend the code. Please try again later.');
    } finally {
      setAuthBusy(false);
    }
  };
  const handleLogout = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthMessage(t('Something went wrong. Please try again.'));
    else { setCurrentUser(null); setAuthPassword(''); }
  };
  const openDashboardView = (view = 'home') => {
    const hash = view === 'resume' ? '#resume-builder' : view === 'interview' ? '#mock-interview' : view === 'analysis' ? '#ai-analysis' : view === 'voice-test' ? '#voice-test' : view === 'profile' ? '#my-profile' : '#dashboard';
    if (window.location.hash !== hash) window.history.pushState({ dashboardView: view }, '', hash);
    setDashboardView(view);
    const standaloneToolPage = ['resume', 'interview', 'analysis'].includes(view);
    document.body.classList.toggle('standalone-tool-page', standaloneToolPage);
    document.body.classList.toggle('dashboard-page', !standaloneToolPage);
    closeMenu();
    window.scrollTo(0, 0);
  };
  const openHomePage = () => {
    if (window.location.hash !== '#home') window.history.pushState({}, '', '#home');
    setDashboardView('home');
    document.body.classList.remove('dashboard-page');
    document.body.classList.remove('standalone-tool-page');
    closeMenu();
    window.scrollTo(0, 0);
  };
  const openProductFeedback = () => {
    setProductRating(0);
    setProductFeedbackText('');
    setFeatureRequestText('');
    setProductFeedbackMessage('');
    setProductFeedbackMessageError(false);
    setFeedbackSubmitted(false);
    setShowProductFeedback(true);
  };
  const requestProductFeedback = () => {
    if (!feedbackSubmitted) openProductFeedback();
  };
  const submitProductFeedback = async event => {
    event.preventDefault();
    const comment = productFeedbackText.trim();
    const featureRequest = featureRequestText.trim();
    const messages = language === 'hi'
      ? { invalid: 'कृपया 1–5 स्टार चुनें और कम से कम 3 अक्षरों की टिप्पणी लिखें।', missing: 'फीडबैक डेटाबेस अभी कॉन्फ़िगर नहीं है।', saved: 'धन्यवाद! आपका फीडबैक सेव हो गया।', failed: 'फीडबैक सेव नहीं हो सका। कृपया बाद में फिर कोशिश करें।' }
      : language === 'hinglish'
        ? { invalid: '1–5 stars chunein aur kam se kam 3 characters ka comment likhein.', missing: 'Feedback database abhi configure nahi hai.', saved: 'Shukriya! Aapka feedback save ho gaya.', failed: 'Feedback save nahi ho paya. Thodi der baad phir try karein.' }
        : { invalid: 'Choose 1–5 stars and write a comment of at least 3 characters.', missing: 'Feedback storage is not configured yet.', saved: 'Thank you! Your feedback was saved.', failed: 'Feedback could not be saved. Please try again later.' };
    if (!productRating || comment.length < 3 || comment.length > 2000 || featureRequest.length > 2000) {
      setProductFeedbackMessage(messages.invalid);
      setProductFeedbackMessageError(true);
      return;
    }
    if (!supabaseConfigured || !supabase) {
      setProductFeedbackMessage(messages.missing);
      setProductFeedbackMessageError(true);
      return;
    }
    setProductFeedbackBusy(true);
    setProductFeedbackMessage('');
    setProductFeedbackMessageError(false);
    try {
      const { error } = await supabase.from('product_feedback').insert({
        rating: productRating,
        comment,
        feature_request: featureRequest,
        language,
      });
      if (error) throw error;
      setFeedbackSubmitted(true);
      setProductFeedbackMessage(messages.saved);
    } catch {
      setProductFeedbackMessage(messages.failed);
      setProductFeedbackMessageError(true);
    } finally {
      setProductFeedbackBusy(false);
    }
  };
  const recordPracticeScore = score => {
    const day = localDateKey();
    setProfileProgress(current => ({
      ...current,
      activeDates: [...new Set([...current.activeDates, day])].sort(),
      scoresByDay: { ...current.scoresByDay, [day]: [...(current.scoresByDay[day] || []), score] },
    }));
  };
  const updateResume = setter => event => { setter(event.target.value); setResumeSaved(false); };
  const submitAnswer = (event) => {
    event.preventDefault();
    const words = answer.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    const hasOwnership = language === 'hi' ? /(मैंने|मेरा|मेरी|हमने|हमारा)/.test(answer) : language === 'hinglish' ? /\b(maine|mera|meri|humne|hamara|maine khud)\b/i.test(answer) : /\b(i|i'm|i've|my|we|our)\b/i.test(answer);
    const hasAction = language === 'hi' ? /(किया|बनाया|डिज़ाइन|योजना|संगठित|जाँचा|सुधारा|हल|प्रबंधित|विकसित|सीखा|पूरा|विश्लेषण|तैयार|सुना)/.test(answer) : language === 'hinglish' ? /\b(kiya|banaya|design|plan|organize|test|sudhar|solve|manage|develop|seekha|complete|analyze|tayyar|sunna|lead|built)\b/i.test(answer) : /\b(led|built|created|designed|planned|organized|tested|improved|solved|researched|coordinated|managed|delivered|developed|learned|presented|helped|worked|communicated|prioritized|reduced|increased|launched|completed|analyzed|implemented|supported|prepared|decided|listened)\b/i.test(answer);
    const hasImpact = language === 'hi' ? /(नतीजा|परिणाम|सुधार|बढ़ा|घटा|बचाया|पूरा|हासिल|सीखा|प्रतिक्रिया)/.test(answer) : language === 'hinglish' ? /\b(result|nateeja|parinaam|sudhar|badha|ghata|bachaya|poora|hasil|seekha|feedback)\b/i.test(answer) : /\b(result|improved|increased|reduced|saved|launched|delivered|grew|solved|completed|achieved|helped|enabled|feedback|finished|learned)\b/i.test(answer);
    const hasMetric = /\b\d+(?:[.,]\d+)?\s?%?\b/.test(answer);
    const hasReflection = language === 'hi' ? /(सीखा|सबक|समझा|बेहतर|अगली बार|भविष्य)/.test(answer) : language === 'hinglish' ? /\b(seekha|lesson|samjha|better|improve|agli baar|aage)\b/i.test(answer) : /\b(learned|lesson|realized|understood|grew|improve|next time|in future)\b/i.test(answer);
    const hasNextStep = language === 'hi' ? /(अगली बार|आगे|भविष्य में|जारी रखूँगा|लागू करूँगा)/.test(answer) : language === 'hinglish' ? /\b(agli baar|aage|future mein|continue karunga|apply karunga)\b/i.test(answer) : /\b(next time|in future|going forward|would now|will continue|apply this)\b/i.test(answer);
    const sentenceCount = answer.split(/[.!?]+/).filter(sentence => sentence.trim()).length;
    const checks = [
      { label: 'Specific example', points: words.length >= 25 ? 2 : words.length >= 8 ? 1 : 0 },
      { label: 'Your action', points: hasOwnership && hasAction ? 2 : hasOwnership || hasAction ? 1 : 0 },
      { label: 'Result or evidence', points: hasImpact && hasMetric ? 2 : hasImpact || hasMetric ? 1 : 0 },
      { label: 'Learning and growth', points: hasReflection && hasNextStep ? 2 : hasReflection ? 1 : 0 },
      { label: 'Clear detail', points: words.length >= 30 && sentenceCount >= 2 ? 2 : words.length >= 12 ? 1 : 0 },
    ];
    const score = Math.max(1, checks.reduce((total, check) => total + check.points, 0));
    const level = score >= 8 ? 'Strong answer' : score >= 6 ? 'Good progress' : score >= 4 ? 'Developing answer' : 'Needs more detail';
    const summary = score >= 8
      ? 'Your answer has a clear structure. Add a concrete result if you can.'
      : score >= 5
        ? 'Good start. Add one specific action and explain what changed because of it.'
        : 'Your idea is a start. Add a real example, what you did, and the result.';
    const phrases = [];
    if (!hasOwnership || !hasAction) phrases.push('I planned…', 'I built…', 'I coordinated…');
    if (!hasImpact) phrases.push('As a result…', 'This helped…');
    if (!hasReflection) phrases.push('I learned…', 'Next time I would…');
    if (!phrases.length) phrases.push('For example…', 'The result was…', 'I learned…');
    const improvements = [];
    if (checks[0].points < 2) improvements.push('Add a short situation or goal.');
    if (checks[1].points < 2) improvements.push('Say what you personally did.');
    if (checks[2].points < 2) improvements.push('Explain the result or evidence.');
    if (checks[3].points < 2) improvements.push('Finish with what you learned.');
    const rewrites = buildAnswerRewrites(answer, language, hasAction, hasImpact);
    setFeedback({ score, level, summary, checks, phrases, improvements, rewrites, sampleAnswer: sampleAnswerFor(questions[role][questionIndex], language) });
    recordPracticeScore(score);
    requestProductFeedback();
  };
  const nextQuestion = () => { setQuestionIndex(index => (index + 1) % questions[role].length); setAnswer(''); setFeedback(null); };
  const saveAsPdf = () => window.print();
  const saveAnalysisAsPdf = () => {
    document.body.classList.add('printing-analysis');
    const finishPrint = () => document.body.classList.remove('printing-analysis');
    window.addEventListener('afterprint', finishPrint, { once: true });
    window.print();
  };
  const standaloneToolPage = ['resume', 'interview', 'analysis'].includes(dashboardView);
  const standaloneToolPanel = dashboardView === 'resume'
    ? <ResumeBuilderPanel language={language} completion={completion} initial={initial} name={name} email={email} headline={headline} summary={summary} education={education} skills={skills} project={project} setName={setName} setEmail={setEmail} setHeadline={setHeadline} setSummary={setSummary} setEducation={setEducation} setSkills={setSkills} setProject={setProject} resumeSaved={resumeSaved} setResumeSaved={setResumeSaved} updateResume={updateResume} saveAsPdf={saveAsPdf} onToolActionComplete={requestProductFeedback}/>
    : dashboardView === 'interview'
      ? <MockInterviewPanel language={language} role={role} setRole={setRole} questions={questions} questionIndex={questionIndex} setQuestionIndex={setQuestionIndex} answer={answer} setAnswer={setAnswer} feedback={feedback} setFeedback={setFeedback} submitAnswer={submitAnswer} nextQuestion={nextQuestion}/>
      : <AIResumeAnalysisPanel language={language} analysisDraft={analysisDraft} setAnalysisDraft={setAnalysisDraft} saveAsPdf={saveAnalysisAsPdf} onToolActionComplete={requestProductFeedback}/>;

  return <>
    <header className="topbar">
      <a href="#home" className="brand" aria-label="CareerReady home"><BrandMark/><span>career<span className="brand-accent">ready</span></span></a>
      <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'nav open' : 'nav'}>
        <a href="#about" onClick={closeMenu}>{t('About')}</a><a href="#features" onClick={closeMenu}>{t('Features')}</a><a href="#how-it-works" onClick={closeMenu}>{t('How it works')}</a><a href="#faq" onClick={closeMenu}>{t('FAQ')}</a><a href="#technology" onClick={closeMenu}>{t('Technology')}</a>
        <LanguagePicker language={language} onChange={setLanguage}/><a className="nav-cta" href="#dashboard" onClick={event => {event.preventDefault();openDashboardView('home')}}>{t('Dashboard')} <LayoutDashboard size={15}/></a>
      </nav>
    </header>

    <div className="auth-strip">{currentUser ? <div className="auth-account-state"><span><b>{t('Signed in as')}</b> {currentUser.email}</span><button className="nav-cta auth-strip-button" type="button" onClick={handleLogout}>{t('Log out')} <LogIn size={15}/></button></div> : <button className="nav-cta auth-strip-button" type="button" onClick={() => openAuth('signup')}>{t('Sign up / Log in')} <LogIn size={15}/></button>}</div>

    {authOpen && <div className="auth-overlay" onMouseDown={event => {if(event.target === event.currentTarget && authStep !== 'sms') setAuthOpen(false)}}><section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-dialog-title"><button type="button" className="auth-dialog-close" aria-label={t('Close account dialog')} onClick={() => {if(authStep !== 'sms') setAuthOpen(false)}}><X size={17}/></button><span className="auth-dialog-icon"><LogIn size={19}/></span><small className="auth-dialog-eyebrow">CAREERREADY ACCOUNT</small><h2 id="auth-dialog-title">{authStep === 'sms' ? (language === 'hi' ? 'मोबाइल नंबर सत्यापित करें' : language === 'hinglish' ? 'Mobile verify karein' : 'Verify your mobile') : authMode === 'signup' ? t('Create your account') : t('Welcome back')}</h2><p className="auth-dialog-lede">{authStep === 'sms' ? (language === 'hi' ? 'आपके खाते को सुरक्षित रखने के लिए SMS code डालें।' : language === 'hinglish' ? 'Account secure karne ke liye SMS code enter karein.' : 'Enter the SMS code to secure your account.') : authMode === 'signup' ? t('Keep your career preparation organized.') : t('Continue your CareerReady journey.')}</p>{authStep !== 'sms' && <div className="auth-mode-tabs" role="tablist" aria-label={t('Account action')}><button type="button" role="tab" aria-selected={authMode === 'signup'} className={authMode === 'signup' ? 'is-selected' : ''} onClick={() => {setAuthMode('signup');setAuthMessage('')}}>{t('Sign up')}</button><button type="button" role="tab" aria-selected={authMode === 'login'} className={authMode === 'login' ? 'is-selected' : ''} onClick={() => {setAuthMode('login');setAuthMessage('')}}>{t('Log in')}</button></div>}{!supabaseConfigured&&<div className="auth-local-notice"><b>{t('Account setup needed')}</b><p>{t('Add your Supabase URL and public key to the project .env file, then restart the app.')}</p></div>}{authStep === 'sms' ? <form className="auth-form" onSubmit={handleAuthOtpSubmit}><p className="auth-otp-destination">{language === 'hi' ? 'SMS code भेजा गया:' : language === 'hinglish' ? 'SMS code bheja gaya:' : 'SMS code sent to:'} {pendingMfaPhone}</p><label>SMS verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" minLength={6} maxLength={8} value={authOtp} onChange={event=>setAuthOtp(event.target.value.replace(/[^0-9]/g, '').slice(0, 8))} placeholder="123456" required/></label>{authMessage&&<p className="auth-message" role="status">{authMessage}</p>}<div className="auth-otp-actions"><button type="submit" className="nav-cta auth-submit-button" disabled={!supabaseConfigured||authBusy}>{authBusy ? (language === 'hi' ? 'जाँच हो रही है…' : language === 'hinglish' ? 'Verify ho raha hai…' : 'Verifying…') : (language === 'hi' ? 'Code जाँचें' : language === 'hinglish' ? 'Code verify karein' : 'Verify code')} <ArrowRight size={15}/></button><button type="button" className="auth-inline-link" onClick={resendAuthOtp} disabled={!supabaseConfigured||authBusy}>{language === 'hi' ? 'नया code भेजें' : language === 'hinglish' ? 'Naya code bhejein' : 'Resend code'}</button></div></form> : <form className="auth-form" onSubmit={handleAuthSubmit}>{authMode === 'signup'&&<div className="auth-two-column"><label>{language === 'hi' ? 'पहला नाम' : language === 'hinglish' ? 'First name' : 'First name'}<input autoComplete="given-name" value={authName} onChange={event=>setAuthName(event.target.value)} placeholder={language === 'hi' ? 'अपना पहला नाम' : 'First name'} required/></label><label>{language === 'hi' ? 'उपनाम' : language === 'hinglish' ? 'Surname' : 'Surname'}<input autoComplete="family-name" value={authSurname} onChange={event=>setAuthSurname(event.target.value)} placeholder={language === 'hi' ? 'अपना उपनाम' : 'Surname'} required/></label><label>{language === 'hi' ? 'जन्मतिथि' : language === 'hinglish' ? 'Date of birth' : 'Date of birth'}<input type="date" autoComplete="bday" max={localDateKey()} value={authDob} onChange={event=>setAuthDob(event.target.value)} required/></label><label>{language === 'hi' ? 'उम्र' : language === 'hinglish' ? 'Age' : 'Age'}<input type="number" value={signupAge(authDob)} readOnly aria-readonly="true" placeholder={language === 'hi' ? 'जन्मतिथि से निकलेगी' : 'Calculated from DOB'}/></label></div>}<label>{t('Email address')}<input type="email" autoComplete="email" value={authEmail} onChange={event=>setAuthEmail(event.target.value)} placeholder={t('Enter your email')} required/></label>{authMode === 'signup'&&<label>{language === 'hi' ? 'मोबाइल नंबर (country code सहित)' : language === 'hinglish' ? 'Mobile number (country code ke saath)' : 'Mobile number (with country code)'}<input type="tel" autoComplete="tel" value={authMobile} onChange={event=>setAuthMobile(event.target.value)} placeholder="+91 98765 43210" required/></label>}<label>{t('Password')}<input type="password" autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} minLength={8} value={authPassword} onChange={event=>setAuthPassword(event.target.value)} placeholder={t('At least 8 characters')} required/></label>{authMessage&&<p className="auth-message" role="status">{authMessage}</p>}<button type="submit" className="nav-cta auth-submit-button" disabled={!supabaseConfigured||authBusy}>{authBusy ? (authMode === 'signup' ? t('Creating account…') : t('Logging in…')) : (authMode === 'signup' ? t('Create account') : t('Log in'))} <ArrowRight size={15}/></button></form>}<p className="auth-local-note">{authStep === 'sms' ? (language === 'hi' ? 'Email confirmation के बाद यह SMS verification है।' : language === 'hinglish' ? 'Email confirm ke baad ye SMS verification hai.' : 'This SMS check follows your email confirmation.') : t('Account access is hosted in your Supabase project.')}</p></section></div>}

    <main>
      <section className="hero section-wrap" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot"/> {t('YOUR NEXT CHAPTER STARTS HERE')}</div>
          <h1>{language === 'hi' ? <>तैयार होकर<br/><span>आगे बढ़ें।</span></> : language === 'hinglish' ? <>Ready hokar<br/><span>agla step lo.</span></> : <>Show up ready<br/>for <span>what’s next.</span></>}</h1>
          <p className="hero-lede">{t('A student-first career prep platform to help you build a stronger resume, practice interviews, and take your next step with confidence.')}</p>
          <div className="hero-actions"><a className="button button-dark" href="#try-it">{t('Explore the demo')} <ArrowRight size={17}/></a><a className="text-link" href="#about">{t('Discover the project')} <ArrowDown size={16}/></a></div>
          <div className="hero-proof"><div className="avatar-stack"><span>M</span><span>I</span><span>+</span></div><p><b>Made for students</b><br/>By Manthan Birla &amp; Mitali Kamle</p></div>
        </div>
        <div className="hero-visual">
          <div className="sunburst" aria-hidden="true"/><div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/>
          <div className="resume-sheet">
            <div className="resume-sheet-top"><span className="mini-brand"><span/> careerready</span><span className="resume-label">RESUME PREVIEW</span></div>
            <div className="resume-profile"><div className="profile-avatar">AM</div><div><strong>Alex Morgan</strong><small>Information Technology Student</small></div><span className="tiny-check"><Check size={12}/></span></div>
            <div className="resume-rule"/><div className="resume-section-title">PROFILE</div><div className="fake-line long"/><div className="fake-line medium"/>
            <div className="resume-section-title spaced">SELECTED PROJECT</div><div className="project-preview"><span className="project-icon"><Layers3 size={16}/></span><div><b>Campus Connect</b><small>React · Firebase · UI design</small></div><ArrowUpRight size={14}/></div>
            <div className="resume-section-title spaced">SKILLS</div><div className="skill-pills"><i>React</i><i>Python</i><i>SQL</i><i>+3</i></div>
            <div className="resume-footer"><span><Sparkles size={13}/> Profile looks promising</span><span className="score">82<span>/100</span></span></div>
          </div>
          <div className="floating-card feedback-card"><span className="float-icon"><WandSparkles size={16}/></span><div><b>A little more detail</b><small>Show the impact of your work</small></div><ArrowUpRight size={14}/></div>
          <div className="floating-card practice-card"><span className="practice-wave"><AudioLines size={21}/></span><div><b>Practice session</b><small>Question 2 of 5</small></div><span className="play-button"><Play size={12} fill="currentColor"/></span></div>
          <div className="decor-star star-a">✳</div><div className="decor-star star-b">✳</div>
        </div>
        <a href="#about" className="scroll-cue">SCROLL TO EXPLORE <span><ArrowDown size={14}/></span></a>
      </section>

      <section className="intro-section" id="about"><div className="section-wrap intro-grid"><div className="section-label"><span>01 / THE PROJECT</span><i/></div><div className="intro-main"><h2>Good preparation<br/>changes how you <em>show up.</em></h2><div className="intro-bottom"><p>CareerReady is an AI-powered resume builder and mock interview preparation system designed for students and freshers. It brings essential job-readiness tools into one friendly place.</p><div className="intro-note"><span className="note-icon"><Target size={18}/></span><span>Minor Project<br/><b>Academic Year 2026–27</b></span></div></div></div></div></section>

      <section className="features-section section-wrap" id="features"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> {t('THE TOOLKIT')}</div><h2>{language === 'en' ? <>Everything you need<br/>to <em>move forward.</em></> : <>{t('Everything you need')}<br/><em>{t('move forward.')}</em></>}</h2></div><p>{t('From the first draft to the interview room, build momentum one step at a time.')}</p></div>
        <div className="feature-grid">{features.map(({icon: Icon, number, title, text, color, tag}) => {const targetView = number === '03' ? 'interview' : number === '02' ? 'analysis' : 'resume'; const targetLabel = number === '03' ? 'Open Mock Interview' : number === '02' ? 'Open AI Analysis' : 'Open Resume Builder'; return <article className="feature-card" key={number}><div className="feature-card-top"><span className={`feature-icon ${color}`}><Icon size={21}/></span><span className="feature-number">{number}</span></div><span className="feature-tag">{t(tag)}</span><h3>{t(title)}</h3><p>{t(text)}</p><button type="button" className="feature-open-action" onClick={() => openDashboardView(targetView)}>{t(targetLabel)}<ArrowRight size={15}/></button></article>})}</div>
      </section>

      <section className="dashboard-section" id="dashboard">{(dashboardView === 'home' || dashboardView === 'profile' || dashboardView === 'voice-test') && <div className="section-wrap"><div className="dashboard-shell">
        <aside className="dashboard-sidebar"><a className="dashboard-brand" href="#home" aria-label="CareerReady home" onClick={event => {event.preventDefault();openHomePage()}}><BrandMark/><span>career<span>ready</span></span></a><div className="dashboard-nav-label">{t('WORKSPACE')}</div><nav className="dashboard-nav"><a className="dashboard-home-link" href="#home" onClick={event => {event.preventDefault();openHomePage()}}><Home size={16}/>{t('Home')}</a><a className={dashboardView === 'home' ? 'dashboard-nav-active' : ''} href="#dashboard" aria-current={dashboardView === 'home' ? 'page' : undefined} onClick={event => {event.preventDefault();openDashboardView('home')}}><LayoutDashboard size={16}/>{t('Dashboard')}</a><a className={dashboardView === 'profile' ? 'dashboard-nav-active' : ''} href="#my-profile" aria-current={dashboardView === 'profile' ? 'page' : undefined} onClick={event => {event.preventDefault();openDashboardView('profile')}}><UserRound size={16}/>{t('MY PROFILE')}</a><a className={dashboardView === 'resume' ? 'dashboard-nav-active' : ''} href="#resume-builder" aria-current={dashboardView === 'resume' ? 'page' : undefined} onClick={event => {event.preventDefault();openDashboardView('resume')}}><FileText size={16}/>{t('Resume Builder')}</a><a className={dashboardView === 'analysis' ? 'dashboard-nav-active' : ''} href="#ai-analysis" aria-current={dashboardView === 'analysis' ? 'page' : undefined} onClick={event => {event.preventDefault();openDashboardView('analysis')}}><Sparkles size={16}/>{t('AI ANALYSIS')}</a><a className={dashboardView === 'interview' ? 'dashboard-nav-active' : ''} href="#mock-interview" aria-current={dashboardView === 'interview' ? 'page' : undefined} onClick={event => {event.preventDefault();openDashboardView('interview')}}><Mic2 size={16}/>{t('MOCK INTERVIEW')}</a><a className={dashboardView === 'voice-test' ? 'dashboard-nav-active' : undefined} href="#voice-test" aria-current={dashboardView === 'voice-test' ? 'page' : undefined} onClick={event => {event.preventDefault();openDashboardView('voice-test')}}><MessageCircle size={16}/>{t('Interview Practice')}</a></nav><div className="dashboard-profile"><span>{initial}</span><div><b>{name || t('Your profile')}</b><small>{t('STUDENT WORKSPACE')}</small></div></div></aside>
        <div className="dashboard-main">{dashboardView === 'home' ? <>
          <div className="dashboard-topline"><span>CAREERREADY&nbsp; / &nbsp;{t('Dashboard').toUpperCase()}</span><span className="dashboard-topline-actions"><LanguagePicker language={language} onChange={setLanguage}/><i/> {t('PRIVATE WORKSPACE')}</span></div>
          <div className="dashboard-greeting"><div><small>{t('YOUR CAREERREADY SPACE')}</small><h2>{t('Welcome back,')} {name.trim().split(/\s+/)[0] || 'there'}.</h2><p>{t('Take one clear step toward your next opportunity.')}</p></div><span className="dashboard-date"><Sparkles size={15}/>{t('KEEP BUILDING, ONE STEP AT A TIME')}</span></div>
          <div className="dashboard-stats"><article><div><span>{t('RESUME DETAILS')}</span><FileText size={16}/></div><strong>{completion}<small> / 7</small></strong><p>{t('Details in your current draft')}</p><div className="dashboard-stat-meter"><i style={{width:`${(completion / 7) * 100}%`}}/></div></article><article><div><span>{t('INTERVIEW TRACKS')}</span><Mic2 size={16}/></div><strong>{String(Object.keys(questions).length).padStart(2,'0')}</strong><p>{t('Roles to practice for')}</p><div className="dashboard-stat-tags"><span>Dev</span><span>Data</span><span>Design</span><span>General</span><span>HR</span></div></article><article className="dashboard-next-stat"><div><span>{t('YOUR NEXT STEP')}</span><ArrowUpRight size={16}/></div><strong>{t('INTERVIEW PRACTICE')}</strong><p>{t('Practice interview questions and review your written answers.')}</p><button type="button" className="dashboard-tool-open dashboard-next-action" onClick={() => openDashboardView('voice-test')}>{t('Start interview practice')} <ArrowRight size={13}/></button></article></div>
          <div className="dashboard-tools-heading"><div><span>{t('YOUR TOOLS')}</span><h3>{t('Choose where to begin.')}</h3></div><a href="#try-it">{t('Watch the walkthrough')} <ArrowRight size={14}/></a></div>
          <div className="dashboard-tools"><article className="dashboard-tool dashboard-resume-tool"><div className="dashboard-tool-top"><span className="dashboard-tool-icon resume-tool-icon"><FileText size={19}/></span><span className="dashboard-tool-label">{t('RESUME BUILDER')}</span><span className="dashboard-tool-status">01</span></div><h4>{t('Build your resume')}</h4><p>{t('Bring your education, skills, and projects together in a clear, shareable draft.')}</p><div className="dashboard-resume-mini"><span className="dashboard-mini-avatar">{initial}</span><span><b>{name || t('Your name')}</b><small>{headline || t('Add your headline')}</small></span><Check size={14}/></div><div className="dashboard-tool-foot"><span>{completion} / 7 {t('details added')}</span><button type="button" className="dashboard-tool-open" onClick={() => openDashboardView('resume')}>{t('Open Resume Builder')} <ArrowRight size={14}/></button></div></article>
            <article className="dashboard-tool dashboard-analysis-tool"><div className="dashboard-tool-top"><span className="dashboard-tool-icon analysis-tool-icon"><Sparkles size={19}/></span><span className="dashboard-tool-label">{t('AI ANALYSIS')}</span><span className="dashboard-tool-status">02</span></div><h4>{t('Improve an existing resume')}</h4><p>{t('Upload a resume, find gaps, strengthen wording, and save a polished draft as PDF.')}</p><div className="dashboard-tool-foot"><span>{t('Photo, text, and file review')}</span><button type="button" className="dashboard-tool-open" onClick={() => openDashboardView('analysis')}>{t('Open AI Analysis')} <ArrowRight size={14}/></button></div></article>
            <article className="dashboard-tool dashboard-interview-tool"><div className="dashboard-tool-top"><span className="dashboard-tool-icon interview-tool-icon"><Mic2 size={19}/></span><span className="dashboard-tool-label">{t('MOCK INTERVIEW')}</span><span className="dashboard-tool-status">03</span></div><h4>{t('Practice an interview')}</h4><p>{t('Choose a role, answer a realistic question, and review helpful prompts.')}</p><div className="dashboard-question-mini"><small>{t(role).toUpperCase()} · {t('QUESTION')} {String(questionIndex + 1).padStart(2,'0')}</small><b>{t(questions[role][questionIndex])}</b></div><div className="dashboard-tool-foot"><span>{t('Private practice preview')}</span><button type="button" className="dashboard-tool-open" onClick={() => openDashboardView('interview')}>{t('Start Mock Interview')} <ArrowRight size={14}/></button></div></article>
          </div>
        </> : <>
          <div className="dashboard-topline"><span>CAREERREADY&nbsp; / &nbsp;{dashboardView === 'resume' ? t('RESUME BUILDER') : dashboardView === 'interview' ? t('MOCK INTERVIEW') : dashboardView === 'analysis' ? t('AI ANALYSIS') : dashboardView === 'voice-test' ? t('Interview Practice') : t('MY PROFILE')}</span><span className="dashboard-topline-actions"><LanguagePicker language={language} onChange={setLanguage}/><i/> {t('PRIVATE WORKSPACE')}</span></div>
          <div className="dashboard-workspace-heading"><div><small>{dashboardView === 'voice-test' ? t('INTERVIEW PRACTICE') : t('YOUR CAREERREADY SPACE')}</small><h2>{dashboardView === 'resume' ? t('Your resume, taking shape.') : dashboardView === 'interview' ? t('Practice one answer.') : dashboardView === 'analysis' ? t('Polish your resume.') : dashboardView === 'voice-test' ? t('Interview Practice') : t('Your progress, at a glance.')}</h2><p>{dashboardView === 'resume' ? t('Add your details and see your resume update as you go.') : dashboardView === 'interview' ? t('Choose a role, answer a question, and review helpful prompts.') : dashboardView === 'analysis' ? t('Improve a resume you already made, then save a stronger draft.') : dashboardView === 'voice-test' ? t('Practice interview questions and review your written answers.') : t('See your scores, progress level, and practice days.')}</p></div><button type="button" className="dashboard-back-button" onClick={() => openDashboardView('home')}><ArrowLeft size={14}/> {t('Back to dashboard')}</button></div>
           {dashboardView === 'resume' ? <ResumeBuilderPanel language={language} completion={completion} initial={initial} name={name} email={email} headline={headline} summary={summary} education={education} skills={skills} project={project} setName={setName} setEmail={setEmail} setHeadline={setHeadline} setSummary={setSummary} setEducation={setEducation} setSkills={setSkills} setProject={setProject} resumeSaved={resumeSaved} setResumeSaved={setResumeSaved} updateResume={updateResume} saveAsPdf={saveAsPdf}/> : dashboardView === 'interview' ? <MockInterviewPanel language={language} role={role} setRole={setRole} questions={questions} questionIndex={questionIndex} setQuestionIndex={setQuestionIndex} answer={answer} setAnswer={setAnswer} feedback={feedback} setFeedback={setFeedback} submitAnswer={submitAnswer} nextQuestion={nextQuestion}/> : dashboardView === 'analysis' ? <AIResumeAnalysisPanel language={language} analysisDraft={analysisDraft} setAnalysisDraft={setAnalysisDraft} saveAsPdf={saveAnalysisAsPdf} onToolActionComplete={requestProductFeedback}/> : dashboardView === 'voice-test' ? <VoiceInterviewTest language={language} onScore={recordPracticeScore} onToolActionComplete={requestProductFeedback}/> : <MyProfilePanel language={language} name={name} headline={headline} overallScore={overallScore} todayScore={todayScore} activeDays={profileProgress.activeDates.length} totalSessions={allScores.length} weeklyScores={weeklyScores} currentLevel={currentLevel} currentLevelIndex={currentLevelIndex} nextLevel={nextLevel} levelProgress={levelProgress}/>}
        </>}</div>
      </div></div>}</section>

      <section className="demo-section" id="try-it"><div className="section-wrap"><div className="section-heading demo-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> TRY THE PRODUCT</div><h2>Make your next step <em>stronger.</em></h2></div><p>See the CareerReady workflow from your first profile details to a more confident interview answer.</p></div>
        <section className="walkthrough" aria-label="CareerReady product walkthrough">
          <div className="walkthrough-copy"><div className="eyebrow"><span className="eyebrow-dot"/> CAREERREADY, IN 45 SECONDS</div><h3>See how the pieces<br/>fit <em>together.</em></h3><p>Follow a student from their first profile to a more confident interview answer.</p><div className="walkthrough-current"><span className="walkthrough-current-icon"><WalkthroughIcon size={17}/></span><div><small>STEP {String(walkthroughStep + 1).padStart(2,'0')} / 05</small><b>{activeWalkthrough.title}</b><span>{activeWalkthrough.detail}</span></div></div><div className="walkthrough-steps" role="group" aria-label="Walkthrough steps">{walkthrough.map((item, index) => <button key={item.label} type="button" className={index === walkthroughStep ? 'is-active' : ''} onClick={() => {setWalkthroughStep(index);setWalkthroughPlaying(false)}} aria-pressed={index === walkthroughStep} aria-label={`Show step ${index + 1}: ${item.title}`}>{String(index + 1).padStart(2,'0')}</button>)}</div></div>
          <div className="walkthrough-player" aria-live="polite">
            <div className="walkthrough-window"><div className="walkthrough-bar"><div className="window-dots"><i/><i/><i/></div><span>app.careerready.in</span><span className="window-secure"><Check size={11}/> PRIVATE SESSION</span></div>
              <div className={`walkthrough-screen screen-${walkthroughStep}`} key={walkthroughStep}>
                <aside className="walkthrough-sidebar"><BrandMark/><span className="walk-nav active"><FileText size={13}/> My profile</span><span className="walk-nav"><Sparkles size={13}/> Resume review</span><span className="walk-nav"><Mic2 size={13}/> Interview</span><div className="walk-sidebar-user"><span>AM</span><small>Alex Morgan</small></div></aside>
                <div className="walkthrough-app"><div className="walk-app-top"><span>Good morning, Alex <span>✦</span></span><small>YOUR CAREER SPACE</small></div><div className="walk-app-content"><div className="walk-app-label"><span><WalkthroughIcon size={13}/>{activeWalkthrough.label}</span><small>{String(walkthroughStep + 1).padStart(2,'0')} / 05</small></div><h4>{activeWalkthrough.title}</h4><p>{activeWalkthrough.text}</p>
                  {walkthroughStep === 0 && <div className="walk-form-preview"><span>YOUR HEADLINE</span><b>Information Technology student</b><span>WHAT YOU BRING</span><b>Curiosity · React · Problem solving</b><div><Check size={12}/> Profile saved</div></div>}
                  {walkthroughStep === 1 && <div className="walk-resume-preview"><div><span className="walk-monogram">AM</span><span><b>Alex Morgan</b><small>IT student · React developer</small></span><Check size={13}/></div><i/><i/><i className="short"/><small>PROFILE STRENGTH <b>82%</b></small><div className="walk-meter"><i/></div></div>}
                  {walkthroughStep === 2 && <div className="walk-insight"><span><Sparkles size={15}/></span><div><b>Add the impact</b><small>Show what changed because of your project.</small></div><ArrowUpRight size={14}/></div>}
                  {walkthroughStep === 3 && <div className="walk-question"><small><MessageCircle size={12}/> SOFTWARE DEVELOPER</small><b>Tell me about a challenge you solved.</b><span><AudioLines size={13}/> Take a moment to think</span></div>}
                  {walkthroughStep === 4 && <div className="walk-feedback"><div>82<small>/100</small></div><span><b>Clear example</b><small>Try adding a specific result to make it stronger.</small></span><Check size={14}/></div>}
                </div></div>
              </div><div className="walkthrough-controls"><button type="button" className="walk-play" onClick={() => setWalkthroughPlaying(!walkthroughPlaying)} aria-label={walkthroughPlaying ? 'Pause walkthrough' : 'Play walkthrough'}>{walkthroughPlaying?<Pause size={14} fill="currentColor"/>:<Play size={14} fill="currentColor"/>}</button><div className="walk-progress"><span style={{width:`${(walkthroughStep / walkthrough.length) * 100}%`}}/></div><span className="walk-time">0:{String(walkthroughStep * 9).padStart(2,'0')} / 0:45</span><button type="button" className="walk-voice" disabled={!voiceAvailable} onClick={() => setWalkthroughVoice(!walkthroughVoice)} aria-label={voiceAvailable ? (walkthroughVoice ? 'Turn voice narration off' : 'Turn voice narration on') : 'Voice narration unavailable in this browser'} aria-pressed={walkthroughVoice && voiceAvailable} title={voiceAvailable ? (walkthroughVoice ? 'Voice narration on' : 'Voice narration off') : 'Voice narration unavailable in this browser'}>{walkthroughVoice?<Volume2 size={14}/>:<VolumeX size={14}/>}</button><button type="button" className="walk-restart" onClick={() => {setWalkthroughStep(0);setWalkthroughPlaying(false)}} aria-label="Restart walkthrough"><RotateCcw size={14}/></button></div>
            </div><p className="walkthrough-caption">{voiceAvailable ? 'Spoken narration uses your browser’s available voice. Select a step or press play to follow along.' : 'Voice narration is unavailable in this browser preview. Select a step or press play to follow the visual walkthrough.'}</p>
          </div>
        </section>
      </div></section>

      <section className="workflow-section section-wrap" id="how-it-works"><div className="workflow-intro"><div className="eyebrow"><span className="eyebrow-dot"/> SIMPLE BY DESIGN</div><h2>Your prep,<br/>in <em>four steps.</em></h2><p>A connected flow keeps the focus on steady progress, not figuring out what to do next.</p><a className="text-link" href="#try-it">Explore the demo <ArrowRight size={16}/></a></div><div className="workflow-list">{steps.map((s,i)=><div className="workflow-step" key={s}><span className="workflow-no">0{i+1}</span><span className="workflow-icon">{[<GraduationCap/>,<FileText/>,<Mic2/>,<BarChart3/>][i]}</span><div><h3>{s}</h3><p>{['Share your education, skills, and goals.','Create a polished resume or spot what could be stronger.','Explore questions shaped around the role you want.','Review suggestions and try again with more confidence.'][i]}</p></div><ArrowUpRight className="workflow-arrow" size={17}/></div>)}</div></section>

      <section className="architecture-section" id="technology"><div className="section-wrap architecture-grid"><div className="architecture-copy"><div className="eyebrow"><span className="eyebrow-dot"/> UNDER THE HOOD</div><h2>Thoughtful tools.<br/><em>One clear flow.</em></h2><p>The project pairs a simple web interface with a Python backend and an AI service for resume and interview support.</p><div className="architecture-callout"><span><Layers3 size={18}/></span><div><b>Designed to connect</b><small>Flask handles app logic and requests; Gemini supports AI-powered analysis.</small></div></div></div><div className="architecture-flow"><div className="flow-node user-node"><span className="node-icon"><GraduationCap size={19}/></span><span><small>01 / YOU</small><b>Student</b></span><span className="node-state">START</span></div><div className="flow-connector"><i/><span>YOUR INPUT</span><i/></div><div className="flow-node"><span className="node-icon coral-icon"><Layers3 size={19}/></span><span><small>02 / EXPERIENCE</small><b>Web interface</b></span><span className="node-state">HTML · CSS · JS</span></div><div className="flow-connector"><i/><span>REQUESTS</span><i/></div><div className="flow-duo"><div className="flow-node small-node"><span className="node-icon violet-icon"><BookOpen size={18}/></span><span><small>03 / BACKEND</small><b>Python + Flask</b></span></div><div className="flow-node small-node"><span className="node-icon mint-icon"><Sparkles size={18}/></span><span><small>04 / AI</small><b>Gemini API</b></span></div></div><div className="flow-connector"><i/><span>ANALYSIS &amp; FEEDBACK</span><i/></div><div className="flow-node result-node"><span className="node-icon green-icon"><Check size={19}/></span><span><small>05 / RESULT</small><b>Suggestions to grow</b></span><span className="node-state">YOUR NEXT STEP</span></div><div className="stack-strip"><span>DATA <b>MongoDB / Firebase</b></span><span>VERSION CONTROL <b>Git + GitHub</b></span><span>DEVELOPMENT <b>Visual Studio Code</b></span></div></div></div></section>

      <section className="future-section section-wrap"><div className="future-head"><div className="eyebrow"><span className="eyebrow-dot"/> NEXT ON THE HORIZON</div><h2>Room to <em>grow.</em></h2><p>Ideas for making career preparation more personal, accessible, and useful.</p></div><div className="future-grid"><div className="future-item"><span>01</span><b>Voice-based practice</b><small>Build confidence speaking out loud.</small></div><div className="future-item"><span>02</span><b>Communication insights</b><small>Understand clarity and delivery.</small></div><div className="future-item"><span>03</span><b>Opportunity matching</b><small>Explore jobs and internships by skill.</small></div><div className="future-item"><span>04</span><b>More ways to connect</b><small>LinkedIn support and language options.</small></div></div></section>

      <section className="cta-section"><div className="cta-shape shape-one"/><div className="cta-shape shape-two"/><div className="cta-corner-stars cta-stars-left" aria-hidden="true"><span>✦</span><i>✧</i></div><div className="cta-corner-stars cta-stars-right" aria-hidden="true"><span>✧</span><i>✦</i></div><div className="cta-inner"><span className="cta-icon"><Sparkles size={19}/></span><p>YOUR FUTURE IS A WORK IN PROGRESS</p><h2 className="cta-vanishing"><span className="cta-gold">Your next step</span><br/>starts today.</h2><a className="button button-light" href="#try-it">Explore the interactive demo <ArrowUpRight size={16}/></a></div><div className="cta-side-note">BUILD A LITTLE<br/>MORE CONFIDENCE<br/><b>EVERY DAY ↗</b></div></section>
    </main>

    <main className="faq-main" aria-label="CareerReady frequently asked questions"><section className="faq-section section-wrap" id="faq"><div className="faq-intro"><div className="eyebrow"><span className="eyebrow-dot"/> {t('QUICK ANSWERS')}</div><h2>{t('Frequently asked')}<br/><em>{t('questions.')}</em></h2><p>{t('Learn what each tool does, how your information is handled, and where to get started.')}</p></div><div className="faq-list">
      <details className="faq-item"><summary>{t('What is CareerReady?')}</summary><p>{t('CareerReady is a student-focused career preparation preview with separate pages for Resume Builder, AI Analysis, and Mock Interview.')}</p></details>
      <details className="faq-item"><summary>{t('How do I start using a tool?')}</summary><p>{t('Go to the Toolkit cards on Home and choose Open Resume Builder, Open AI Analysis, or Open Mock Interview. Each opens on its own page, with Home and Dashboard buttons at the top.')}</p></details>
      <details className="faq-item"><summary>{t('Can AI Analysis make my resume perfect?')}</summary><p>{t('It checks common resume sections and wording, then gives editable suggestions. Review every change and keep only details that are true to your experience. Live Gemini analysis is not connected in this preview.')}</p></details>
      <details className="faq-item"><summary>{t('Can I upload a PDF, Word file, or resume photo?')}</summary><p>{t('You can select those files or use the camera. This browser preview may not extract text from PDF or Word files, and photo text detection depends on browser support. If text does not appear, copy it into the resume box.')}</p></details>
      <details className="faq-item"><summary>{t('How do I save my resume as a PDF?')}</summary><p>{t('Choose Save as PDF in Resume Builder or AI Analysis. When the browser print window opens, select Save as PDF as the printer or destination.')}</p></details>
      <details className="faq-item"><summary>{t('Are interview scores and feedback official ratings?')}</summary><p>{t('No. They are practice prompts based on answer structure and detail. They are not recruiter evaluations or hiring predictions.')}</p></details>
      <details className="faq-item"><summary>{t('How does the rating and suggestion form work?')}</summary><p>{(language === 'hi' ? 'आपकी रेटिंग और टिप्पणी CareerReady के प्रोजेक्ट डेटाबेस में सेव होगी। कृपया निजी जानकारी न लिखें।' : language === 'hinglish' ? 'Aapki rating aur comment CareerReady ke project database mein save honge. Private information na likhein.' : 'Your rating and comment are saved to the CareerReady project database. Please leave out private information.')}</p></details>
    </div></section></main>

    <section className="home-feedback-section"><div className="section-wrap"><div className="home-feedback-card"><div><span className="eyebrow">{language === 'hi' ? 'आपकी राय मायने रखती है' : language === 'hinglish' ? 'Aapki rai matter karti hai' : 'YOUR FEEDBACK MATTERS'}</span><h2>{language === 'hi' ? 'CareerReady को बेहतर बनाने में मदद करें।' : language === 'hinglish' ? 'CareerReady ko aur behtar banane mein help karein.' : 'Help make CareerReady better.'}</h2><p>{language === 'hi' ? 'अपनी रेटिंग दें और बताएं कि हम क्या सुधार सकते हैं।' : language === 'hinglish' ? 'Rating dein aur batayein hum kya improve kar sakte hain.' : 'Leave a rating and tell us what we can improve.'}</p></div><button type="button" className="button button-light" onClick={openProductFeedback}>{language === 'hi' ? 'रेटिंग और टिप्पणी दें' : language === 'hinglish' ? 'Rating aur comment dein' : 'Rate and comment'} <ArrowRight size={15}/></button></div></div></section>

    <section id="resume-print-root" className="print-document" aria-label="Resume print view"><header><span>CAREERREADY</span><h1>{name || 'Your name'}</h1><p className="print-headline">{headline || 'Professional headline'}</p><p className="print-email">{email}</p></header><div className="print-section"><h2>Profile</h2><p>{summary}</p></div><div className="print-section"><h2>Education</h2><p>{education}</p></div><div className="print-section"><h2>Skills</h2><p>{skills}</p></div><div className="print-section"><h2>Featured project</h2><p>{project}</p></div></section>
    <section id="analysis-print-root" className="print-document" aria-label="Improved resume print view"><header><span>CAREERREADY · RESUME REVIEW</span><h1>Improved Resume Draft</h1><p className="print-headline">Edit bracketed prompts and check every suggested phrase before saving.</p></header><div className="print-section"><h2>Resume</h2><p>{analysisDraft}</p></div></section>

    {standaloneToolPage && <>
      <header className="standalone-toolbar"><a href="#home" className="brand" aria-label="CareerReady home" onClick={event => {event.preventDefault();openHomePage()}}><BrandMark/><span>career<span className="brand-accent">ready</span></span></a><div className="standalone-toolbar-actions"><LanguagePicker language={language} onChange={setLanguage}/><button type="button" className="standalone-home-button" onClick={openHomePage}><Home size={15}/> {t('Home')}</button><button type="button" className="standalone-dashboard-button" onClick={() => openDashboardView('home')}><LayoutDashboard size={15}/> {t('Dashboard')}</button></div></header>
      <main className="standalone-tool-main"><div className="standalone-tool-inner"><div className="standalone-tool-heading"><div><small>CAREERREADY&nbsp; / &nbsp;{t(dashboardView === 'resume' ? 'RESUME BUILDER' : dashboardView === 'interview' ? 'MOCK INTERVIEW' : 'AI ANALYSIS')}</small><h1>{t(dashboardView === 'resume' ? 'Your resume, taking shape.' : dashboardView === 'interview' ? 'Practice one answer.' : 'Polish your resume.')}</h1><p>{t(dashboardView === 'resume' ? 'Add your details and see your resume update as you go.' : dashboardView === 'interview' ? 'Choose a role, answer a question, and review helpful prompts.' : 'Improve a resume you already made, then save a stronger draft.')}</p></div><span className="standalone-private-tag"><i/> {t('PRIVATE WORKSPACE')}</span></div><div className="standalone-tool-panel">{standaloneToolPanel}</div></div></main>
    </>}

    {showProductFeedback && <ProductFeedbackDialog language={language} rating={productRating} setRating={setProductRating} feedback={productFeedbackText} setFeedback={setProductFeedbackText} featureRequest={featureRequestText} setFeatureRequest={setFeatureRequestText} onSubmit={submitProductFeedback} onClose={() => setShowProductFeedback(false)} isSubmitting={productFeedbackBusy} message={productFeedbackMessage} messageError={productFeedbackMessageError} submitted={feedbackSubmitted}/>}

    <footer className="footer"><div className="footer-main"><div className="footer-brand"><div className="footer-brand-row"><a href="#home" className="brand" aria-label="CareerReady home"><BrandMark/><span>career<span className="brand-accent">ready</span></span></a></div><p>AI-powered resume building &amp;<br/>mock interview preparation.</p></div><div className="footer-links"><div><b>EXPLORE</b><a href="#about">About the project</a><a href="#features">Features</a><a href="#how-it-works">How it works</a></div><div><b>BUILT WITH</b><a href="#technology">React · HTML · CSS</a><a href="#technology">Python · Flask</a><a href="#technology">Gemini API</a></div><div><b>PROJECT TEAM</b><span>Manthan Birla</span><span>Mitali Kamle</span><span>B.Tech · Information Technology</span></div><div><b>REFERENCES</b><a href="https://ai.google.dev/gemini-api/docs" target="_blank" rel="noreferrer">Google Gemini API</a><a href="https://docs.python.org/3/" target="_blank" rel="noreferrer">Python docs</a><a href="https://flask.palletsprojects.com/" target="_blank" rel="noreferrer">Flask docs</a><a href="https://developer.mozilla.org/" target="_blank" rel="noreferrer">HTML, CSS &amp; JavaScript</a><a href="https://www.mongodb.com/docs/" target="_blank" rel="noreferrer">MongoDB · Firebase · GitHub</a></div></div></div><div className="footer-bottom"><span>MINOR PROJECT · ACADEMIC YEAR 2026–27</span><span>SWAMI VIVEKANAND COLLEGE OF ENGINEERING · INDORE</span><a href="#home">BACK TO TOP</a></div></footer>
  </>;
}

function LanguagePicker({ language, onChange, className = '' }) {
  return <label className={`language-picker ${className}`}><span aria-hidden="true">{localize(language, 'Language')}</span><select aria-label={localize(language, 'Language')} value={language} onChange={event => onChange(event.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option><option value="hinglish">Hinglish</option></select></label>;
}

function VoiceInterviewTest({ language, onScore }) {
  return <InterviewBot language={language} questions={questions} localize={localize} onScore={onScore}/>;
}

function ProductFeedbackDialog({ rating, setRating, feedback, setFeedback, featureRequest, setFeatureRequest, onSubmit, onClose, language = 'en', isSubmitting = false, message = '', messageError = false, submitted = false }) {
  const t = value => localize(language, value);
  const commentLength = feedback.trim().length;
  return <div className="product-feedback-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="product-feedback-dialog" role="dialog" aria-modal="true" aria-labelledby="product-feedback-title" onSubmit={onSubmit}>
      <button type="button" className="product-feedback-close" aria-label={t('Close feedback')} onClick={onClose}><X size={16}/></button>
      <span className="product-feedback-icon"><MessageCircle size={18}/></span><small>{t('QUICK PRODUCT FEEDBACK')}</small>
      <h2 id="product-feedback-title">{t('How was your first try?')}</h2><p>{t('Your feedback helps us make CareerReady more useful.')}</p>
      <div className="product-rating-stars" role="group" aria-label={t('Rate CareerReady from 1 to 5')}>
        {[1,2,3,4,5].map(value => <button key={value} type="button" className={value <= rating ? 'is-rated' : ''} aria-label={value + ' / 5'} aria-pressed={rating === value} onClick={() => setRating(value)}><Star size={20} fill={value <= rating ? 'currentColor' : 'none'}/></button>)}
      </div>
      <label>{t('Any feedback for us?')}<textarea required minLength={3} maxLength={2000} value={feedback} onChange={event => setFeedback(event.target.value)} rows={3} placeholder={t('What worked well, or what felt confusing?')}/></label>
      <label>{t('What else should we add?')}<textarea maxLength={2000} value={featureRequest} onChange={event => setFeatureRequest(event.target.value)} rows={2} placeholder={t('Tell us the next feature you would like…')}/></label>
      {message && <p className={'product-feedback-status' + (messageError ? ' is-error' : ' is-success')} role="status">{message}</p>}
      <div className="product-feedback-footer"><small>{language === 'hi' ? 'आपकी रेटिंग और टिप्पणी प्रोजेक्ट डेटाबेस में जमा होगी। निजी जानकारी न लिखें।' : language === 'hinglish' ? 'Aapki rating aur comment project database mein save honge. Private information na likhein.' : 'Your rating and comment will be saved in the project database. Please leave out private information.'}</small><button type="submit" className="button button-dark" disabled={!rating || commentLength < 3 || isSubmitting || submitted}>{isSubmitting ? t('Sending…') : submitted ? t('Feedback sent') : t('Send feedback')} <ArrowRight size={14}/></button></div>
    </form>
  </div>;
}

function AIResumeAnalysisPanel({ language, analysisDraft, setAnalysisDraft, saveAsPdf, onToolActionComplete }) {
  const t = value => localize(language, value);
  const [resumeText, setResumeText] = useState(analysisDraft);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [fileName, setFileName] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [guideStep, setGuideStep] = useState(0);
  const [guidePlaying, setGuidePlaying] = useState(false);
  const [guideVoice, setGuideVoice] = useState(false);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const guideVoiceAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
  const activeGuide = analysisGuideSteps[guideStep];
  const GuideIcon = activeGuide.icon;

  useEffect(() => {
    if (!cameraOpen || !videoRef.current || !cameraStreamRef.current) return;
    videoRef.current.srcObject = cameraStreamRef.current;
    videoRef.current.play().catch(() => {});
  }, [cameraOpen]);
  useEffect(() => () => cameraStreamRef.current?.getTracks().forEach(track => track.stop()), []);
  useEffect(() => {
    if (!guidePlaying) return undefined;
    const timer = window.setInterval(() => setGuideStep(index => (index + 1) % analysisGuideSteps.length), 5000);
    return () => window.clearInterval(timer);
  }, [guidePlaying]);
  useEffect(() => {
    const voice = window.speechSynthesis;
    if (!guidePlaying || !guideVoice || !guideVoiceAvailable || !voice) {
      voice?.cancel();
      return undefined;
    }
    voice.cancel();
    const narration = new window.SpeechSynthesisUtterance(activeGuide.narration);
    narration.rate = 0.96;
    voice.speak(narration);
    return () => voice.cancel();
  }, [guidePlaying, guideVoice, guideStep]);

  const stopCamera = () => {
    cameraStreamRef.current?.getTracks().forEach(track => track.stop());
    cameraStreamRef.current = null;
    setCameraOpen(false);
  };
  const openCamera = async () => {
    setUploadStatus('Allow camera access to take a clear photo of your resume.');
    if (!navigator.mediaDevices?.getUserMedia) {
      setUploadStatus('Camera access is unavailable in this browser. Use Upload photo or paste your resume text.');
      return;
    }
    try {
      cameraStreamRef.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      setCameraOpen(true);
      setUploadStatus('Line up one page of your resume, then capture it.');
    } catch {
      setUploadStatus('Camera permission was not available. You can upload a photo or paste the resume text instead.');
    }
  };
  const capturePhoto = async () => {
    const video = videoRef.current;
    if (!video?.videoWidth) {
      setUploadStatus('Wait until the camera preview appears, then capture the page.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const photo = canvas.toDataURL('image/jpeg', 0.9);
    setPhotoPreview(photo);
    stopCamera();
    setAnalysisResult(null);
    const extracted = await extractPhotoText(photo);
    if (extracted) {
      setResumeText(extracted);
      setUploadStatus('Photo captured and text detected. Review the extracted text before analysis.');
    } else {
      setUploadStatus('Photo captured. If text was not detected automatically, paste the resume text in the box below.');
    }
  };
  const handleResumeFile = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setAnalysisResult(null);
    setUploadStatus('');
    try {
      if (file.type.startsWith('image/')) {
        const photo = await readDataUrl(file);
        setPhotoPreview(photo);
        const extracted = await extractPhotoText(photo);
        if (extracted) {
          setResumeText(extracted);
          setUploadStatus('Photo uploaded and text detected. Review the extracted text before analysis.');
        } else {
          setUploadStatus('Photo uploaded. If text was not detected automatically, paste the resume text in the box below.');
        }
      } else if (file.type.startsWith('text/') || /\.(txt|md)$/i.test(file.name)) {
        const text = await file.text();
        setResumeText(text);
        setAnalysisDraft(text);
        setUploadStatus('Resume text loaded. Review it, then run the analysis.');
      } else {
        setUploadStatus(`${file.name} is selected. Copy its text into the box below to analyze it in this browser demo.`);
      }
    } catch {
      setUploadStatus('This file could not be read. Try a photo, a text file, or paste the resume text below.');
    }
    event.target.value = '';
  };
  const analyzeResume = () => {
    if (!resumeText.trim()) {
      setUploadStatus('Upload a resume or paste its text before starting the review.');
      return;
    }
    const result = reviewResumeText(resumeText);
    setAnalysisResult(result);
    setAnalysisDraft(resumeText.trim());
    setUploadStatus('Review ready. Edit the improved draft before saving it as a PDF.');
    onToolActionComplete?.();
  };
  const applyWordingSuggestions = () => {
    if (!analysisResult) return;
    let improved = resumeText;
    analysisResult.phraseMatches.forEach(item => { improved = improved.replace(new RegExp(item.phrase, 'gi'), item.replacement); });
    analysisResult.typoMatches.forEach(item => { improved = improved.replace(new RegExp(`\\b${item.wrong}\\b`, 'gi'), item.right); });
    setAnalysisDraft(improved);
  };

  return <section className="ai-analysis-page" aria-label={t('AI ANALYSIS')}>
    <div className="analysis-intro-card"><span className="analysis-intro-icon"><Sparkles size={20}/></span><div><small>{t('RESUME REVIEW STUDIO')}</small><h3>{t('Bring the resume you already have.')}</h3><p>{t('Find gaps, sharpen your wording, edit a better draft, and save it as a PDF.')}</p></div></div>

    <section className="analysis-guide-card" aria-label="Resume improvement walkthrough">
      <div className="analysis-guide-heading"><div><small>{t('IN-PAGE VIDEO GUIDE · 20 SECONDS')}</small><h3>{t('See how the review works')}</h3></div><span>{t('Play the walkthrough')}</span></div>
      <div className={`analysis-guide-screen guide-scene-${guideStep}`} aria-live="polite"><div className="analysis-guide-window-bar"><span><i/><i/><i/> {t('CAREERREADY · RESUME REVIEW')}</span><small>{t('PRIVATE WORKSPACE')}</small></div><div className="analysis-guide-stage"><div className="analysis-guide-step-icon"><GuideIcon size={22}/></div><div className="analysis-guide-copy"><small>{t('STEP')} {String(guideStep + 1).padStart(2,'0')} / 04</small><h4>{t(activeGuide.title)}</h4><p>{t(activeGuide.copy)}</p></div><div className="analysis-guide-preview"><span>{t('CAREERREADY REVIEW')}</span><div className="guide-preview-lines"><i/><i/><i/></div><div className="guide-preview-note"><Sparkles size={13}/>{t(guideStep === 0 ? 'Resume added' : guideStep === 1 ? 'Review your checklist' : guideStep === 2 ? 'Choose truthful wording' : 'Ready to save as PDF')}</div></div></div></div>
      <div className="analysis-guide-controls"><button type="button" className="analysis-guide-play" aria-label={t(guidePlaying ? 'Pause walkthrough' : 'Play walkthrough')} onClick={() => setGuidePlaying(!guidePlaying)}>{guidePlaying ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}</button><div className="analysis-guide-progress"><i style={{width:`${((guideStep + 1) / analysisGuideSteps.length) * 100}%`}}/></div><span>{t('STEP')} {guideStep + 1} / 4</span><button type="button" className="analysis-guide-voice" aria-label={guideVoiceAvailable ? t(guideVoice ? 'Turn narration off' : 'Turn narration on') : t('Voice narration unavailable')} title={guideVoiceAvailable ? t(guideVoice ? 'Narration on' : 'Narration off') : t('Voice narration unavailable')} disabled={!guideVoiceAvailable} onClick={() => setGuideVoice(!guideVoice)}>{guideVoice ? <Volume2 size={15}/> : <VolumeX size={15}/>}</button></div>
      <div className="analysis-guide-steps" role="group" aria-label="Walkthrough chapters">{analysisGuideSteps.map((step,index)=><button key={step.title} type="button" className={guideStep===index?'is-active':''} onClick={()=>{setGuideStep(index);setGuidePlaying(false)}} aria-label={`Show walkthrough step ${index+1}: ${step.title}`} aria-pressed={guideStep===index}>{String(index+1).padStart(2,'0')}</button>)}</div>
    </section>

    <section className="analysis-import-card">
      <div className="analysis-section-heading"><div><small>{t('01 / ADD YOUR RESUME')}</small><h3>{t('Upload a photo, file, or paste text.')}</h3><p>{t('For a clear scan, lay the resume flat with good lighting.')}</p></div><span className="analysis-step-count">01</span></div>
      <div className="analysis-source-actions"><label className="analysis-source-button"><Upload size={15}/>{t('Upload resume / photo')}<input type="file" accept="image/*,.txt,.md,.pdf,.doc,.docx" onChange={handleResumeFile}/></label><button type="button" className="analysis-source-button secondary" onClick={openCamera}><Camera size={15}/>{t('Open camera')}</button></div>
      {fileName&&<p className="analysis-file-name"><FileText size={13}/>{fileName}</p>}
      {cameraOpen&&<div className="analysis-camera-panel"><video ref={videoRef} autoPlay playsInline muted aria-label={t('Camera preview of resume')}/><div><button type="button" className="button button-coral" onClick={capturePhoto}>{t('Capture page')} <Camera size={14}/></button><button type="button" className="analysis-cancel-camera" onClick={stopCamera}>{t('Cancel')}</button></div></div>}
      {photoPreview&&!cameraOpen&&<div className="analysis-photo-preview"><img src={photoPreview} alt={t('Resume photo preview')}/><span>{t('Resume photo preview')}</span></div>}
      <label className="analysis-resume-label" htmlFor="existing-resume-text">{t('RESUME TEXT')} <small>{t('We review the text you provide. Photo text detection depends on browser support.')}</small></label>
      <textarea id="existing-resume-text" className="analysis-resume-input" rows={9} value={resumeText} onChange={event=>{setResumeText(event.target.value);setAnalysisResult(null)}} placeholder={t('Paste your current resume here. Include headings, skills, projects, and experience so the review can spot what is missing…')}/>
      {uploadStatus&&<p className="analysis-upload-status" role="status">{t(uploadStatus)}</p>}
      <div className="analysis-run-row"><p>{t('Your file stays in this browser preview.')}</p><button type="button" className="button button-coral" onClick={analyzeResume}>{t('Review my resume')} <ArrowRight size={15}/></button></div>
    </section>

    {analysisResult&&<section className="analysis-results" aria-label="Resume review results">
      <div className="analysis-result-heading"><div className="analysis-score-badge"><strong>{analysisResult.score}</strong><small>/10</small></div><div><small>{t('STRUCTURE SCORE')}</small><h3>{t(analysisResult.score>=8?'Strong foundation':analysisResult.score>=5?'Good start, with room to grow':'Let’s strengthen the basics')}</h3><p>{t('Quick checks for completeness, action language, and evidence of results.')}</p></div></div>
      <div className="analysis-check-grid">{analysisResult.checks.map(check=><div className={check.passed?'analysis-check passed':'analysis-check needs-work'} key={check.label}><span>{check.passed?<Check size={13}/>:<CircleHelp size={13}/>}</span><b>{t(check.label)}</b><small>{t(check.passed?'Present':'Review this')}</small></div>)}</div>
      <div className="analysis-result-columns"><article className="analysis-advice-card"><small>WHAT TO IMPROVE</small><h3>Make your resume easier to scan.</h3><ul>{analysisResult.advice.map(item=><li key={item}>{item}</li>)}{analysisResult.typoMatches.map(item=><li key={item.wrong}>Correct “{item.wrong}” to “{item.right}”.</li>)}</ul></article><article className="analysis-phrases-card"><small>STRONGER PHRASES</small><h3>Say what you did and why it mattered.</h3>{analysisResult.phraseMatches.length ? analysisResult.phraseMatches.map(item=><div className="analysis-phrase-pair" key={item.phrase}><span>“{item.phrase}”</span><ArrowRight size={13}/><b>“{item.replacement}”</b></div>) : <p>No common weak phrases found. Make each bullet specific and evidence-based.</p>}<p className="analysis-truth-note">Only use a stronger phrase if it accurately describes your work.</p></article></div>
      <article className="analysis-draft-card"><div className="analysis-section-heading"><div><small>02 / POLISH YOUR DRAFT</small><h3>Improved resume draft</h3><p>Apply suggested phrase fixes, then edit every bracketed prompt to match your real experience.</p></div></div><textarea className="analysis-improved-draft" rows={12} value={analysisDraft} onChange={event=>setAnalysisDraft(event.target.value)} aria-label="Edit improved resume draft"/><div className="analysis-draft-actions"><button type="button" className="button button-outline form-submit" onClick={applyWordingSuggestions}>Apply wording suggestions <WandSparkles size={14}/></button><button type="button" className="button button-dark form-submit" onClick={saveAsPdf} disabled={!analysisDraft.trim()}><Download size={15}/> Save polished resume as PDF</button></div><small className="analysis-pdf-note">Your browser’s print dialog will let you choose “Save as PDF”.</small></article>
    </section>}
    <p className="analysis-local-note">{t('This preview uses local structure and wording checks; live Gemini feedback is not connected. PDF, DOCX, or photo text may need to be pasted if this browser cannot extract it automatically.')}</p>
  </section>;
}

function MyProfilePanel({ language, name, headline, overallScore, todayScore, activeDays, totalSessions, weeklyScores, currentLevel, currentLevelIndex, nextLevel, levelProgress }) {
  const t = value => localize(language, value);
  const initial = name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'AM';
  const hasScores = totalSessions > 0;
  return <section className="my-profile-view" aria-label={t('MY PROFILE')}>
    <div className="profile-person-card"><span className="profile-person-avatar">{initial}</span><div><small>{t('CAREERREADY MEMBER')}</small><h3>{name || t('Your profile')}</h3><p>{headline || t('Career preparation learner')}</p></div><span className="profile-level-badge"><Award size={15}/>{t(currentLevel.name)}</span></div>
    <div className="profile-stat-grid">
      <article className="profile-stat-card"><span className="profile-stat-icon"><Target size={17}/></span><small>{t('OVERALL SCORE')}</small><strong>{hasScores ? <>{overallScore.toFixed(1)}<span>/10</span></> : '—'}</strong><p>{hasScores ? <>{t('Average across practice answers')} · {totalSessions}</> : t('Your first scored answer will appear here.')}</p></article>
      <article className="profile-stat-card"><span className="profile-stat-icon today-icon"><Sparkles size={17}/></span><small>{t('TODAY’S SCORE')}</small><strong>{todayScore === null ? '—' : <>{todayScore.toFixed(1)}<span>/10</span></>}</strong><p>{todayScore === null ? t('No answers scored today yet.') : t('Average of today’s practice answers.')}</p></article>
      <article className="profile-stat-card"><span className="profile-stat-icon days-icon"><CalendarDays size={17}/></span><small>{t('DAYS ACTIVE')}</small><strong>{activeDays}<span> {t(activeDays === 1 ? 'day' : 'days')}</span></strong><p>{t('Days you have opened CareerReady in this browser.')}</p></article>
    </div>
    <div className="profile-detail-grid">
      <article className="profile-detail-card profile-trend-card"><div className="profile-card-heading"><div><small>{t('LAST 7 DAYS')}</small><h3>{t('Your score trend')}</h3></div><span>{totalSessions} {t('scored')} {t(totalSessions === 1 ? 'answer' : 'answers')}</span></div><div className="profile-chart-grid">{weeklyScores.map(day=><div className="profile-chart-day" key={day.key} title={`${day.label}: ${day.average === null ? t('no score') : `${day.average.toFixed(1)} out of 10`} · ${day.count} ${t(day.count === 1 ? 'answer' : 'answers')}`}><span>{day.average === null ? '—' : day.average.toFixed(1)}</span><div className="profile-chart-bar"><i style={{height:day.average === null ? '0%' : `${Math.max(8, day.average * 10)}%`}}/></div><small>{day.label}</small></div>)}</div>{!hasScores&&<p className="profile-empty-note">{t('Submit a Mock Interview answer to start your score history.')}</p>}<p className="profile-chart-footnote">{t('Daily averages from your submitted Mock Interview practice answers.')}</p></article>
      <article className="profile-detail-card profile-level-card"><div className="profile-card-heading"><div><small>{t('YOUR CAREERREADY LEVEL')}</small><h3>{t(currentLevel.name)}</h3></div><span className="profile-level-icon"><Award size={18}/></span></div><p className="profile-level-description">{t('Your level grows as your average interview practice score improves.')}</p><div className="profile-level-progress-copy"><span>{t('Overall average')} <b>{hasScores ? `${overallScore.toFixed(1)} / 10` : t('Not scored yet')}</b></span><span>{nextLevel ? <>{t('Next:')} {t(nextLevel.name)} {t('at')} {nextLevel.threshold}/10</> : t('Top level reached')}</span></div><div className="profile-level-meter"><i style={{width:`${levelProgress}%`}}/></div><div className="profile-level-ladder">{profileLevels.map((level,index)=><div key={level.name} className={`${index === currentLevelIndex ? 'level-current' : ''} ${index < currentLevelIndex ? 'level-complete' : ''}`}><span>{index < currentLevelIndex ? <Check size={11}/> : index + 1}</span><small>{t(level.name)}</small></div>)}</div><p className="profile-level-footnote">{t('Score bands: Beginner → Learner → Developing → Advanced → Pro.')}</p></article>
    </div>
    <p className="profile-storage-note">{t('Your progress is saved in this browser on this device.')}</p>
  </section>;
}

function ResumeBuilderPanel({ language = 'en', completion, initial, name, email, headline, summary, education, skills, project, setName, setEmail, setHeadline, setSummary, setEducation, setSkills, setProject, resumeSaved, setResumeSaved, updateResume, saveAsPdf, onToolActionComplete }) {
  const t = value => localize(language, value);
  return <article className="demo-panel builder-panel dashboard-workspace-panel" id="resume-builder">
    <div className="panel-heading"><div className="panel-icon lavender"><FileText size={20}/></div><div><span className="feature-tag">{t('RESUME BUILDER')}</span><h3>{t('Your resume, taking shape')}</h3></div><span className="step-counter">01 / 02</span></div><p className="panel-desc">{t('Add your details and see your resume update as you go.')}</p>
    <div className="resume-progress"><span><b>{completion}</b> of 7 details added</span><div className="resume-progress-track"><i style={{width:`${(completion / 7) * 100}%`}}/></div></div>
    <div className="builder-layout"><form className="builder-form" onSubmit={event => {event.preventDefault();setResumeSaved(true);onToolActionComplete?.()}}>
      <label>{t('Full name')}<input autoComplete="name" value={name} onChange={updateResume(setName)} placeholder={t('e.g. Alex Morgan')}/></label>
      <label>{t('Email address')}<input autoComplete="email" type="email" value={email} onChange={updateResume(setEmail)} placeholder={t('you@example.com')}/></label>
      <label>{t('Professional headline')}<input value={headline} onChange={updateResume(setHeadline)} placeholder={t('e.g. Information Technology student')}/></label>
      <label>{t('Short profile')}<textarea rows="2" value={summary} onChange={updateResume(setSummary)} placeholder={t('What do you bring to a team?')}/></label>
      <label>{t('Education')}<input value={education} onChange={updateResume(setEducation)} placeholder={t('Degree, institution, year')}/></label>
      <label>{t('Skills')}<input value={skills} onChange={updateResume(setSkills)} placeholder={t('React, Python, SQL')}/></label>
      <label>{t('Featured project')}<textarea rows="3" value={project} onChange={updateResume(setProject)} placeholder={t('What you built and what it does')}/></label>
      <div className="builder-actions"><button className="button button-dark form-submit" type="submit">{t('Save my draft')} <Check size={15}/></button><button className="button button-outline form-submit" type="button" onClick={saveAsPdf}><Download size={15}/> {t('Save as PDF')}</button></div>
      {resumeSaved&&<span className="form-success" role="status"><Check size={14}/> {t('Draft updated in this session')}</span>}
    </form>
      <div className="live-resume"><div className="live-resume-head"><div className="live-monogram">{initial}</div><div className="live-resume-contact"><b>{name || t('Your name')}</b><small>{headline || 'Your headline'}</small><small>{email || 'Your email'}</small></div></div><div className="live-resume-body"><b>PROFILE</b><p>{summary || 'Add a short profile'}</p><b>EDUCATION</b><p>{education || 'Add your education'}</p><b>SKILLS</b><p>{skills || 'Add your skills'}</p><b>PROJECT</b><p>{project || 'Add a featured project'}</p></div><div className="live-resume-foot"><span>CAREERREADY</span><span>LIVE PREVIEW</span></div></div>
    </div><div className="prototype-note"><CircleHelp size={15}/> {t('Your draft stays in this browser. PDF export opens the print dialog so you can save a copy.')}</div>
  </article>;
}

function MockInterviewPanel({ language = 'en', role, setRole, questions, questionIndex, setQuestionIndex, answer, setAnswer, feedback, setFeedback, submitAnswer, nextQuestion }) {
  const t = value => localize(language, value);
  return <article className="demo-panel interview-panel dashboard-workspace-panel" id="mock-interview">
    <div className="panel-heading"><div className="panel-icon mint"><Mic2 size={20}/></div><div><span className="feature-tag">{t('MOCK INTERVIEW')}</span><h3>{t('Practice one answer')}</h3></div><span className="step-counter">02 / 02</span></div><p className="panel-desc">{t('Pick a role, answer a question, and get a few useful prompts to improve.')}</p>
    <label className="select-label" htmlFor="role-select">{t('INTERVIEW CATEGORY')}<select id="role-select" value={role} onChange={event=>{setRole(event.target.value);setQuestionIndex(0);setAnswer('');setFeedback(null)}}>{Object.keys(questions).map(questionRole=><option key={questionRole}>{t(questionRole)}</option>)}</select><ChevronDown className="select-chevron" size={15}/></label>
    <div className="question-card"><span className="question-overline"><MessageCircle size={14}/> {t('YOUR QUESTION')} <span>{String(questionIndex + 1).padStart(2,'0')}</span></span><p>{t(questions[role][questionIndex])}</p><div className="question-meta"><span><Mic2 size={13}/> {t('Take a moment to think')}</span><span>~ 2 min</span></div></div>
    <form onSubmit={submitAnswer}><label className="answer-label" htmlFor="answer">{t('YOUR RESPONSE')}</label><textarea id="answer" value={answer} onChange={event=>{setAnswer(event.target.value);setFeedback(null)}} placeholder={t('Describe the situation, what you did, and what happened…')} rows="5"/><div className="answer-actions"><span><AudioLines size={14}/> {t('Private practice preview')}</span><button className="button button-coral" type="submit">{t('Review my answer')} <ArrowRight size={15}/></button></div></form>
    {feedback&&<section className="feedback-result" aria-label={t('Interview answer feedback')} aria-live="polite"><div className="feedback-result-heading"><div className="feedback-score">{feedback.score}<small>/10</small></div><div className="feedback-title"><span className="feature-tag">{t('YOUR ANSWER LEVEL')}</span><b>{t(feedback.level)}</b><p>{t(feedback.summary)}</p></div></div><div className="feedback-checks">{feedback.checks.map(check=><span key={check.label} className={check.points === 2 ? 'check-good' : check.points === 1 ? 'check-partial' : 'check-needed'}><span>{t(check.label)}</span><b>{check.points}/2</b></span>)}</div>{feedback.rewrites?.length>0&&<div className="feedback-rewrite-section"><div className="feedback-rewrite-heading"><span className="feedback-subtitle">{t('MISTAKES IN YOUR SENTENCE')}</span><h4>{t('Improve the exact line')}</h4></div>{feedback.rewrites.map((rewrite,index)=><article className="feedback-rewrite-card" key={`${index}-${rewrite.phrase}`}><div><small>{t('YOUR ORIGINAL LINE')}</small><p><MarkedPhrase text={rewrite.original} phrase={rewrite.phrase}/></p></div><div><small>{t('STRONGER, MORE SPECIFIC VERSION')}</small><p>{rewrite.improved}</p></div><span>{t(rewrite.reason)}</span></article>)}</div>}<div className="feedback-coaching"><div className="feedback-phrases"><span className="feedback-subtitle">{t('WORDS & PHRASES TO TRY')}</span><div className="phrase-list">{feedback.phrases.map(phrase=><span key={phrase}>{t(phrase)}</span>)}</div><p>{feedback.improvements.length ? feedback.improvements.map(item=>t(item)).join(' ') : t('Keep this structure and make your result as specific as you can.')}</p></div><div className="sample-answer"><span className="feedback-subtitle">{t('STRONGER ANSWER EXAMPLE')}</span><p>{feedback.sampleAnswer}</p><small>{t('Use this example as a guide. Keep only facts that match your own experience.')}</small></div></div><button type="button" className="next-question" onClick={nextQuestion}>{t('Next question')} <ArrowRight size={14}/></button></section>}
    {!feedback&&<div className="interview-tip"><Sparkles size={15}/><span><b>{t('Answer tip')}</b> {t('Try a real example and explain your part in it.')}</span></div>}
    <p className="local-feedback-note">{t('The 1–10 practice score checks detail, your actions, results, and reflection. It is a writing guide, not an AI or recruiter rating.')}</p>
  </article>;
}

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" focusable="false"><path d="M9 7.5h9.2l4.3 4.3v12.7H9z"/><path d="M18 7.8v4.5h4.4M12.3 16.3h7M12.3 19.6h4.5"/><path className="brand-mark-star" d="m24.4 6.2.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z"/></svg></span>;
}

createRoot(document.getElementById('root')).render(<App/>);
