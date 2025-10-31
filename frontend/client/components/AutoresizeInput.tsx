import { useRef, type ChangeEventHandler, type DetailedHTMLProps, type HTMLAttributes, type RefObject } from 'react';

export type AutoresizingInputProps = DetailedHTMLProps<
	HTMLAttributes<HTMLInputElement>,
	HTMLInputElement
>;

// TODO

export default function AutoresizingInput(props: AutoresizingInputProps) {
	const inputRef = useRef<HTMLInputElement>(null);

  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {

    props.onChange?.(event);
  };

	return (
    <>
      <input
        {...props}
        ref={inputRef}
        onChange={handleChange}
      />
      <span>{}</span>
    </>
  );
}
