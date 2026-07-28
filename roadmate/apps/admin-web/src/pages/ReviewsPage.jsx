import React from 'react';
import { Card } from 'antd';

export default function ReviewsPage() {
  return (
    <div className="p-4">
      <Card className="rounded-2xl shadow-sm border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-2 font-sans">⭐ Customer Reviews Hub</h2>
        <p className="text-slate-500 text-sm font-sans">
          Monitor and moderate customer reviews, ratings distribution, and vendor responses to ensure quality.
        </p>
      </Card>
    </div>
  );
}
