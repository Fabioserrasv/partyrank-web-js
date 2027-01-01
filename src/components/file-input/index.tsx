'use client'
import React, { forwardRef } from 'react';
import { ImageUp } from 'lucide-react';
import './file-input.scss';

type FileInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  displayName: string;
  name: string;
  hint?: string;
  fileName?: string;
  errorMessage?: string;
}

// O input nativo fica transparente por cima da caixa: cada navegador desenha o seu de um jeito,
// mas clique, teclado e arrastar e soltar continuam funcionando.
const FileInput = forwardRef<HTMLInputElement, FileInputProps>(({ displayName, name, hint, fileName, errorMessage, ...rest }: FileInputProps, ref) => {
  return (
    <div className="fileInput">
      <div className={`fileInputBox ${errorMessage ? 'hasError' : ''}`}>
        <ImageUp className="fileInputIcon" aria-hidden />
        <div className="fileInputText">
          <span className="fileInputName">{fileName || displayName}</span>
          {hint && <span className="fileInputHint">{hint}</span>}
        </div>
        <input ref={ref} {...rest} type="file" name={name} aria-label={displayName} />
      </div>
      {errorMessage && <span className="fileInputError" role="alert">{errorMessage}</span>}
    </div>
  );
});

FileInput.displayName = 'FileInput';

export { FileInput };
