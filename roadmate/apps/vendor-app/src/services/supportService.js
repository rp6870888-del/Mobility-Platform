const faqs = [
  {
    id: '1',
    question: 'How do I accept or manage customer booking leads?',
    answer: 'Navigate to the Visitor Listings tab from the bottom bar. Tap on any lead to view full customer details, required service, contact phone, and WhatsApp action buttons.',
  },
  {
    id: '2',
    question: 'How do I edit my garage working hours?',
    answer: 'Go to the Manage tab or open Business Profile > Edit Profile. Toggle active days and update opening/closing timings.',
  },
  {
    id: '3',
    question: 'How does the Partner Verification badge work?',
    answer: 'Once your GST number and owner identity documents are verified by RoadMate Partner Care, your account receives a "Verified Partner" badge.',
  },
  {
    id: '4',
    question: 'What should I do if I cannot log into my account?',
    answer: 'Use the "Forgot Password?" option on the Login screen to receive a 6-digit verification code via email/SMS.',
  },
];

export const supportService = {
  getFaqs: () => [...faqs],

  submitTicket: async (ticketData) => {
    // Simulate network API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (!ticketData.subject || !ticketData.description) {
      return { success: false, message: 'Please fill in required fields.' };
    }

    return {
      success: true,
      ticketId: `TICK-${Math.floor(100000 + Math.random() * 900000)}`,
      message: 'Support ticket submitted successfully. Partner support will contact you shortly.',
    };
  },
};
