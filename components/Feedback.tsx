import React, { useState } from 'react';

const Feedback: React.FC = () => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    // In a real app, send data to backend here.
  };

  if (submitted) {
    return (
      <div className="bg-green-50 p-8 rounded-3xl border border-green-100 text-center animate-in zoom-in duration-300">
        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h4 className="text-xl font-bold text-green-900 mb-2">Thank You for Your Feedback!</h4>
        <p className="text-green-700">Your insights help LearnPath AI become a better teacher for everyone.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm mt-12">
      <h3 className="text-xl font-bold text-gray-900 mb-2">How helpful is this learning plan?</h3>
      <p className="text-gray-500 text-sm mb-6">Your feedback helps us refine our AI tutor.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex space-x-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`w-12 h-12 rounded-xl transition-all flex items-center justify-center border-2 ${
                rating >= star 
                ? 'bg-yellow-50 border-yellow-400 text-yellow-500 scale-105' 
                : 'bg-white border-gray-100 text-gray-300 hover:border-gray-200'
              }`}
            >
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </button>
          ))}
        </div>

        <textarea
          placeholder="Any comments on the difficulty, topics, or pace?"
          className="w-full p-4 rounded-xl border border-gray-200 focus:border-indigo-500 outline-none h-24 resize-none text-sm"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <button
          type="submit"
          disabled={rating === 0}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-md disabled:opacity-50"
        >
          Submit Feedback
        </button>
      </form>
    </div>
  );
};

export default Feedback;