import { numericTransformer } from './numeric.transformer';

describe('numericTransformer', () => {
  it('convert a string to number', () => {
    // arrange
    const stringValue = '25.50';

    // act
    const result = numericTransformer.from(stringValue);

    //Assert
    expect(result).toBe(25.5);
  });

  it('returns null when the received value is null', () => {
    const nullValue = null;

    const result = numericTransformer.from(nullValue);

    expect(result).toBe(null);
  });

  it('returns the same value has received ', () => {
    const value = 25;

    const result = numericTransformer.to(value);

    expect(result).toBe(value);
  });
});
