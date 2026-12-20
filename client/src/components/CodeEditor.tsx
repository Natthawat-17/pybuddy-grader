import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import type { ProblemLanguage } from '../types';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: ProblemLanguage;
  readOnly?: boolean;
  height?: string;
}

export function CodeEditor({
  value,
  onChange,
  language = 'python',
  readOnly = false,
  height = '100%',
}: CodeEditorProps) {
  const extensions = useMemo(
    () => [language === 'cpp' ? cpp() : python()],
    [language]
  );

  return (
    <div className="h-full min-h-0 w-full overflow-hidden">
      <CodeMirror
        value={value}
        height={height}
        theme={oneDark}
        extensions={extensions}
        readOnly={readOnly}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: false,
          autocompletion: true,
          bracketMatching: true,
          indentOnInput: true,
          tabSize: 4,
        }}
        className="h-full text-sm"
      />
    </div>
  );
}
