import React from 'react';
import Spinner from './Spinner';
import { BrainCircuitIcon, InfoIcon, WarningIcon } from './Icons';

interface CoachingViewProps {
  advice: string;
  isAnalyzing: boolean;
  error: string;
  isConnected: boolean;
}

// A simple utility to render text with markdown-style bolding.
const renderWithBold = (text: string) => {
    return text.split('**').map((part, index) => 
        index % 2 === 1 ? <strong key={index}>{part}</strong> : part
    );
};

// A simple component to render markdown-like text to styled HTML.
const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let inList = false;
    let listItems: React.ReactNode[] = [];

    const flushList = (key: string) => {
        if (inList) {
            elements.push(<ul key={key} className="list-disc list-inside space-y-1 my-2 pl-2">{listItems}</ul>);
            listItems = [];
            inList = false;
        }
    }

    lines.forEach((line, index) => {
        if (line.match(/^(\*|-|\d+\.)\s/)) {
            if (!inList) {
                inList = true;
            }
            const itemText = line.replace(/^(\*|-|\d+\.)\s/, '');
            listItems.push(<li key={index}>{renderWithBold(itemText)}</li>);
        } else {
            flushList(`ul-${index}`);
            if (line.trim() !== '') {
                elements.push(<p key={index}>{renderWithBold(line)}</p>);
            }
        }
    });

    flushList('ul-end');

    return <>{elements}</>;
};

const CoachingView: React.FC<CoachingViewProps> = ({ advice, isAnalyzing, error, isConnected }) => {
  const renderContent = () => {
    if (error) {
      return (
        <div className="flex flex-col items-center text-center p-6 animate-fade-in">
          <WarningIcon className="w-12 h-12 text-red-400 mb-4" />
          <h3 className="font-semibold text-white">Analysis Error</h3>
          <p className="text-sm text-brand-text-secondary">{error}</p>
        </div>
      );
    }

    if (!isConnected) {
        return (
          <div className="flex flex-col items-center text-center p-6 animate-fade-in">
            <InfoIcon className="w-12 h-12 text-blue-400 mb-4" />
            <h3 className="font-semibold text-white">Awaiting Connection</h3>
            <p className="text-sm text-brand-text-secondary">Start a coaching session to begin.</p>
          </div>
        );
    }
    
    if (isAnalyzing && !advice) {
      return (
        <div className="flex items-center justify-center p-6 animate-fade-in">
          <Spinner />
          <p className="ml-3 text-brand-text-secondary">Analyzing your game...</p>
        </div>
      );
    }
    
    return (
        <div className="p-4 text-sm text-brand-text leading-relaxed space-y-2">
            <MarkdownRenderer text={advice} />
        </div>
    );
  };
  
  return (
    <div className="bg-brand-secondary rounded-lg border border-brand-accent shadow-lg flex-grow flex flex-col min-h-[300px] lg:min-h-0">
      <div className="flex items-center gap-3 p-4 border-b border-brand-accent flex-shrink-0">
        <BrainCircuitIcon className="w-6 h-6 text-brand-action" />
        <h2 className="text-lg font-bold">Coach's Advice</h2>
        {isAnalyzing && <Spinner />}
      </div>
      <div className="overflow-y-auto flex-grow" aria-live="polite">
        {renderContent()}
      </div>
    </div>
  );
};

export default CoachingView;