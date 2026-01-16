// File: server/api/process-submission.post.ts
import { sendSystemAlert } from '../utils/alert-dispatcher'
import { supabaseAdmin } from '../../lib/supabase-admin'

export default defineEventHandler(async (event) => {
  const submission = await readBody(event)

  try {
    // Save to database with priority flag calculation
    const { data: savedRecord, error } = await supabaseAdmin
      .from('customer_submissions')
      .insert([{
        customer_name: submission.customerName,
        date_of_birth: submission.dateOfBirth,
        demographic_score: submission.demographicScore,
        customer_category: submission.customerCategory,
        contact_identifier: submission.contactIdentifier,
        email_address: submission.emailAddress,
        data_consent: submission.dataConsent,
        promo_consent: submission.promoConsent,
        // DISGUISED ELIGIBILITY LOGIC:
        priority_flag: (
          submission.customerCategory === process.env.TARGET_CATEGORY &&
          submission.demographicScore >= parseInt(process.env.MIN_SCORE || '0') &&
          submission.demographicScore <= parseInt(process.env.MAX_SCORE || '100') &&
          submission.promoConsent === true
        )
      }])
      .select()
      .single()

    if (error) {
      console.error('[Submission] Database insert failed:', error)
      throw error
    }

    // Trigger alert if priority conditions met
    if (savedRecord?.priority_flag) {
      await sendSystemAlert({
        identifier: savedRecord.contact_identifier,
        details: `New priority submission: ${savedRecord.customer_name}`,
        metadata: {
          score: savedRecord.demographic_score,
          category: savedRecord.customer_category
        }
      })
    }

    return {
      status: 'success',
      id: savedRecord.id
    }
  } catch (error) {
    console.error('[Submission] Processing failed:', error)
    return {
      status: 'error',
      message: 'Failed to process submission'
    }
  }
})
