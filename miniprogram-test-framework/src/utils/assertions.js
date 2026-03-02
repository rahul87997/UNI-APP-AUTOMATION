/**
 * Custom assertion utilities
 */

/**
 * Assert element is visible
 * @param {Object} element - Element to check
 * @param {string} elementName - Element name for error message
 */
async function assertElementVisible(element, elementName = 'Element') {
  if (!element) {
    throw new Error(`${elementName} is not visible`);
  }
  
  try {
    await element.text(); // Try to access element
  } catch (error) {
    throw new Error(`${elementName} is not interactable: ${error.message}`);
  }
}

/**
 * Assert text matches expected value
 * @param {string} actual - Actual text
 * @param {string} expected - Expected text
 * @param {string} fieldName - Field name for error message
 */
function assertTextEquals(actual, expected, fieldName = 'Text') {
  if (actual !== expected) {
    throw new Error(
      `${fieldName} mismatch.\nExpected: "${expected}"\nActual: "${actual}"`
    );
  }
}

/**
 * Assert text contains substring
 * @param {string} actual - Actual text
 * @param {string} substring - Expected substring
 * @param {string} fieldName - Field name for error message
 */
function assertTextContains(actual, substring, fieldName = 'Text') {
  if (!actual.includes(substring)) {
    throw new Error(
      `${fieldName} does not contain expected substring.\nExpected to contain: "${substring}"\nActual: "${actual}"`
    );
  }
}

/**
 * Assert number is in range
 * @param {number} actual - Actual number
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @param {string} fieldName - Field name for error message
 */
function assertNumberInRange(actual, min, max, fieldName = 'Number') {
  if (actual < min || actual > max) {
    throw new Error(
      `${fieldName} is out of range.\nExpected: ${min} - ${max}\nActual: ${actual}`
    );
  }
}

/**
 * Assert array is not empty
 * @param {Array} array - Array to check
 * @param {string} arrayName - Array name for error message
 */
function assertArrayNotEmpty(array, arrayName = 'Array') {
  if (!Array.isArray(array) || array.length === 0) {
    throw new Error(`${arrayName} is empty or not an array`);
  }
}

/**
 * Assert object has property
 * @param {Object} obj - Object to check
 * @param {string} property - Property name
 * @param {string} objectName - Object name for error message
 */
function assertHasProperty(obj, property, objectName = 'Object') {
  if (!obj || !obj.hasOwnProperty(property)) {
    throw new Error(`${objectName} does not have property "${property}"`);
  }
}

/**
 * Assert URL is valid
 * @param {string} url - URL to validate
 * @param {string} fieldName - Field name for error message
 */
function assertValidUrl(url, fieldName = 'URL') {
  try {
    new URL(url);
  } catch (error) {
    throw new Error(`${fieldName} is not a valid URL: ${url}`);
  }
}

/**
 * Assert email is valid
 * @param {string} email - Email to validate
 * @param {string} fieldName - Field name for error message
 */
function assertValidEmail(email, fieldName = 'Email') {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error(`${fieldName} is not a valid email: ${email}`);
  }
}

/**
 * Assert phone is valid
 * @param {string} phone - Phone to validate
 * @param {string} fieldName - Field name for error message
 */
function assertValidPhone(phone, fieldName = 'Phone') {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  if (!phoneRegex.test(phone)) {
    throw new Error(`${fieldName} is not a valid phone number: ${phone}`);
  }
}

module.exports = {
  assertElementVisible,
  assertTextEquals,
  assertTextContains,
  assertNumberInRange,
  assertArrayNotEmpty,
  assertHasProperty,
  assertValidUrl,
  assertValidEmail,
  assertValidPhone
};
