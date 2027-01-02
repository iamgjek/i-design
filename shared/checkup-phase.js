// Switch the public page, recommendation cards and email links together.
// Keep the original audit route working for links already sent.
export const checkupLive = false
export const checkup = '/tools/website-checkup'
export const websiteAudit = '/tools/website-audit'
export const applyPath = checkupLive ? checkup : websiteAudit
