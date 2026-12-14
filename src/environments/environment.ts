// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.


export const environment = {
  production: false,
  // baseUrl: window.location.protocol + '//' + window.location.hostname + ':' + window.location.port,
  // baseUrl: window.location.protocol + '//' + window.location.hostname + ':' + window.location.port,
  baseUrl: window.location.protocol + '//' + window.location.hostname + ':',
  onlineAppointmentApiUrl: '9021/fapi',
  authApiUrl: '4000',
  resourceApiUrl: '4100',

  doctorListApiUrl: 'http://103.101.197.220:9090/online-appointment-api/fapi',

  // email js keys
  emailServiceId: 'service_u229snd',
  emailTemplateId: 'template_wqv9dtg',
  emailPublicKey: 'qE6p4c9loeVou6sVO',
  subcribeTemplateId: 'template_vvv2zq2',

  assetBaseUrl: '',

    //===google re-captcha: I'm not a robot========
  reCaptchaIsNeed: true,
  reCaptchaSiteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.

// baseUrl: window.location.protocol + '//' + window.location.hostname + ':',
