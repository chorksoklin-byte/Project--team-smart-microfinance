import { Fragment, createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import authIllustration from './assets/microfinance-illustration.svg';
const T = { en: { dash: 'Dashboard', cust: 'Customers', income: 'Income', loans: 'Loans', spending: 'Spending', risk: 'Risk dashboard', requests: 'Requests', accessRequests: 'Access requests', messages: 'Messages', paymentSettings: 'Payment settings' }, km: { dash: 'ផ្ទាំងគ្រប់គ្រង', cust: 'អតិថិជន', income: 'ប្រាក់ចំណូល', loans: 'កម្ចី', spending: 'ចំណាយ', risk: 'ផ្ទាំងគ្រប់គ្រងហានិភ័យ', requests: 'សំណើចំណាយ', accessRequests: 'សំណើសុំសិទ្ធិ', messages: 'សារ', paymentSettings: 'ការកំណត់ការទូទាត់' } };
const LANGUAGE = createContext({ lang: 'en', setLang: () => {} });
const KM = {
  Dashboard: 'ផ្ទាំងគ្រប់គ្រង',
  Customers: 'អតិថិជន',
  Income: 'ប្រាក់ចំណូល',
  Loans: 'កម្ចី',
  Spending: 'ចំណាយប្រចាំខែ',
  Messages: 'សារ',
  'Payment settings': 'ការកំណត់ការទូទាត់',
  Logout: 'ចាកចេញ',
  'Sample data. Rates, fees and capital figures are illustrative and must be confirmed against current NBC requirements.': 'ទិន្នន័យគំរូប៉ុណ្ណោះ។ អត្រាការប្រាក់ កម្រៃ និងទុនត្រូវតែផ្ទៀងផ្ទាត់តាមបទប្បញ្ញត្តិបច្ចុប្បន្នរបស់ធនាគារជាតិ។',
  'Customer portal': 'ផ្ទាំងអតិថិជន',
  'Welcome,': 'សូមស្វាគមន៍,',
  Overview: 'ទិដ្ឋភាពទូទៅ',
  'Profile & settings': 'ប្រវត្តិរូប និងការកំណត់',
  'My loans': 'កម្ចីរបស់ខ្ញុំ',
  Repayments: 'ការសងប្រាក់',
  'Income & expenses': 'ចំណូល និងចំណាយ',
  'Contact manager': 'ទាក់ទងអ្នកគ្រប់គ្រង',
  'Complete your customer profile': 'បំពេញប្រវត្តិរូបអតិថិជន',
  'Your dashboard': 'ផ្ទាំងគ្រប់គ្រងរបស់អ្នក',
  'Your loans': 'កម្ចីរបស់អ្នក',
  'Loan repayments': 'ការសងកម្ចី',
  'Contact the manager': 'ទាក់ទងអ្នកគ្រប់គ្រង',
  'Your monthly finances': 'ហិរញ្ញវត្ថុប្រចាំខែរបស់អ្នក',
  'View your own financial information and loan activity.': 'មើលព័ត៌មានហិរញ្ញវត្ថុ និងសកម្មភាពកម្ចីផ្ទាល់ខ្លួនរបស់អ្នក។',
  'When you apply, your request and its progress will appear here.': 'នៅពេលអ្នកដាក់ពាក្យ សំណើ និងវឌ្ឍនភាពរបស់អ្នកនឹងបង្ហាញនៅទីនេះ។',
  'annual': 'ប្រចាំឆ្នាំ',
  'Requested': 'បានស្នើសុំ',
  'Term': 'រយៈពេល',
  'Failed — override reason required': 'មិនឆ្លង — ត្រូវបញ្ចូលមូលហេតុលើកលែង',
  'Sign in': 'ចូលគណនី',
  'Create account': 'បង្កើតគណនី',
  'Signing in…': 'កំពុងចូល…',
  'Creating account…': 'កំពុងបង្កើតគណនី…',
  'New loan application': 'ពាក្យស្នើសុំកម្ចីថ្មី',
  'Send': 'ផ្ញើ',
  'Record payment': 'កត់ត្រាការសងប្រាក់',
  'Your monthly figures provided with your customer profile.': 'តួលេខប្រចាំខែដែលអ្នកបានផ្តល់ក្នុងប្រវត្តិរូបអតិថិជន។',
  'Estimated monthly disposable income': 'ប្រាក់ចំណូលប្រចាំខែដែលនៅសល់ប៉ាន់ស្មាន',
  'Profile saved successfully.': 'បានរក្សាទុកប្រវត្តិរូបដោយជោគជ័យ។',
  'Profile photo': 'រូបថតប្រវត្តិរូប',
  'Upload photo': 'បញ្ចូលរូបថត',
  'Uploading…': 'កំពុងបញ្ចូល…',
  'Profile photo updated successfully.': 'បានធ្វើបច្ចុប្បន្នភាពរូបថតប្រវត្តិរូបដោយជោគជ័យ។',
  'Select a profile photo to upload.': 'សូមជ្រើសរើសរូបថតប្រវត្តិរូបដើម្បីបញ្ចូល។',
  'Profile photo must be a PNG, JPEG, or WebP image.': 'រូបថតប្រវត្តិរូបត្រូវជារូបភាព PNG, JPEG ឬ WebP។',
  'Upload a PNG, JPEG, or WebP image (2 MB maximum).': 'បញ្ចូលរូបភាព PNG, JPEG ឬ WebP (ទំហំអតិបរមា ២ MB)។',
  'Province': 'ខេត្ត/ក្រុង',
  'Loading…': 'កំពុងផ្ទុក…',
  'Sign in failed': 'ការចូលគណនីបរាជ័យ',
  'Loan marked REJECTED': 'ស្ថានភាពកម្ចីត្រូវបានកំណត់ជា «បានបដិសេធ»',
  'No repayments recorded yet.': 'មិនទាន់មានការសងប្រាក់ដែលបានកត់ត្រាទេ។',
  'No customer found': 'រកមិនឃើញអតិថិជនទេ',
  'No customer messages yet.': 'មិនទាន់មានសារពីអតិថិជនទេ។',
  'Responded': 'បានឆ្លើយតប',
  'Demo': 'សាកល្បង',
  'Loan': 'កម្ចី',
  'Type': 'ប្រភេទ',
  'Frequency': 'ប្រេកង់',
  'Term (months)': 'រយៈពេល (ខែ)',
  'Annual rate (%)': 'អត្រាការប្រាក់ប្រចាំឆ្នាំ (%)',
  'Business': 'អាជីវកម្ម',
  'Provider': 'អ្នកផ្តល់សេវា',
  'Instructions': 'សេចក្តីណែនាំ',
  'Loading payment details…': 'កំពុងផ្ទុកព័ត៌មានទូទាត់…',
  'Recording…': 'កំពុងកត់ត្រា…',
  'Saving…': 'កំពុងរក្សាទុក…',
  'Amount (USD)': 'ចំនួនទឹកប្រាក់ (ដុល្លារ)',
  'Purpose': 'គោលបំណង',
  'Working capital': 'ដើមទុនប្រតិបត្តិការ',
  'Biweekly': 'រៀងរាល់ពីរសប្តាហ៍',
  'Log out': 'ចាកចេញ',
  'Add your business and monthly financial details to get started.': 'បញ្ចូលព័ត៌មានអាជីវកម្ម និងហិរញ្ញវត្ថុប្រចាំខែដើម្បីចាប់ផ្តើម។',
  'Loading your account…': 'កំពុងផ្ទុកគណនីរបស់អ្នក…',
  'Loan applications': 'ពាក្យស្នើសុំកម្ចី',
  'Loan repayments recorded': 'ការសងកម្ចីដែលបានកត់ត្រា',
  'Outstanding loan balance': 'សមតុល្យកម្ចីនៅសល់',
  'Monthly disposable income': 'ប្រាក់ចំណូលប្រចាំខែដែលនៅសល់',
  'Recent loan activity': 'សកម្មភាពកម្ចីថ្មីៗ',
  'Request a loan': 'ស្នើសុំកម្ចី',
  'Your loan request has been submitted for review.': 'សំណើកម្ចីរបស់អ្នកត្រូវបានបញ្ជូនដើម្បីពិនិត្យ។',
  'Your customer profile is ready.': 'ប្រវត្តិរូបអតិថិជនរបស់អ្នករួចរាល់ហើយ។',
  'Your profile was updated. Current loan applications were not changed.': 'ប្រវត្តិរូបរបស់អ្នកត្រូវបានធ្វើបច្ចុប្បន្នភាព។ ពាក្យស្នើសុំកម្ចីបច្ចុប្បន្នមិនត្រូវបានផ្លាស់ប្តូរទេ។',
  'Customer profile': 'ប្រវត្តិរូបអតិថិជន',
  'Full name': 'ឈ្មោះពេញ',
  'Khmer name': 'ឈ្មោះជាភាសាខ្មែរ',
  Phone: 'លេខទូរស័ព្ទ',
  Email: 'អ៊ីមែល',
  'Monthly company spending': 'ការចំណាយប្រចាំខែរបស់ក្រុមហ៊ុន',
  'Office rent': 'ថ្លៃជួលការិយាល័យ',
  'Electricity & internet': 'ថ្លៃអគ្គិសនី និងអ៊ីនធឺណិត',
  Transportation: 'ថ្លៃធ្វើដំណើរ',
  'IT & software': 'បច្ចេកវិទ្យាព័ត៌មាន និងកម្មវិធី',
  'Other expenses': 'ចំណាយផ្សេងៗ',
  'Employee salaries': 'ប្រាក់ខែបុគ្គលិក',
  'Not set': 'មិនទាន់កំណត់',
  'Risk dashboard': 'ផ្ទាំងគ្រប់គ្រងហានិភ័យ',
  'Access requests': 'សំណើសុំសិទ្ធិ',
  'Account type': 'ប្រភេទគណនី',
  'Manager': 'អ្នកគ្រប់គ្រង',
  'Accountant': 'គណនេយ្យករ',
  'Staff accounts require super-admin approval before access is granted.': 'គណនីបុគ្គលិកត្រូវការការអនុម័តពីអ្នកគ្រប់គ្រងប្រព័ន្ធ មុនពេលផ្តល់សិទ្ធិប្រើប្រាស់។',
  'Your staff account is waiting for super-admin approval.': 'គណនីបុគ្គលិករបស់អ្នកកំពុងរង់ចាំការអនុម័តពីអ្នកគ្រប់គ្រងប្រព័ន្ធ។',
  'Save monthly spending': 'រក្សាទុកចំណាយប្រចាំខែ',
  'Monthly spending saved.': 'បានរក្សាទុកចំណាយប្រចាំខែ។',
  'Monthly spending by month': 'ចំណាយប្រចាំខែតាមខែ',
  'Submit for manager approval': 'ដាក់ស្នើសុំការអនុម័តពីអ្នកគ្រប់គ្រង',
  'Submitted for manager approval.': 'បានដាក់ស្នើទៅអ្នកគ្រប់គ្រងដើម្បីអនុម័ត។',
  'Requests': 'សំណើ',
  'Expense requests': 'សំណើចំណាយ',
  'No pending expense requests.': 'គ្មានសំណើចំណាយដែលកំពុងរង់ចាំទេ។',
  'Waiting for manager review': 'កំពុងរង់ចាំអ្នកគ្រប់គ្រងពិនិត្យ',
  'Last expense request was rejected. Edit the amounts and submit again.': 'សំណើចំណាយចុងក្រោយត្រូវបានបដិសេធ។ កែចំនួនទឹកប្រាក់ ហើយដាក់ស្នើម្តងទៀត។',
  'Monthly expense request': 'សំណើចំណាយប្រចាំខែ',
  'Submitted by': 'ដាក់ស្នើដោយ',
  'Review the submitted company spending amounts before approving.': 'ពិនិត្យចំនួនចំណាយក្រុមហ៊ុនដែលបានដាក់ស្នើ មុនពេលអនុម័ត។',
  'Total monthly spending': 'ចំណាយប្រចាំខែសរុប',
  'Expense request approved.': 'បានអនុម័តសំណើចំណាយ។',
  'Expense request rejected.': 'បានបដិសេធសំណើចំណាយ។',
  'Accountant account requests': 'សំណើបង្កើតគណនីគណនេយ្យករ',
  'No pending accountant account requests.': 'គ្មានសំណើបង្កើតគណនីគណនេយ្យករដែលកំពុងរង់ចាំទេ។',
  'Accountant account request approved.': 'បានអនុម័តសំណើគណនីគណនេយ្យករ។',
  'Accountant account request rejected.': 'បានបដិសេធសំណើគណនីគណនេយ្យករ។',
  'Accountant request not found or already reviewed.': 'រកមិនឃើញសំណើគណនេយ្យករ ឬសំណើនេះត្រូវបានពិនិត្យរួចហើយ។',
  'An expense update for this month is already awaiting manager review.': 'ការធ្វើបច្ចុប្បន្នភាពចំណាយសម្រាប់ខែនេះកំពុងរង់ចាំអ្នកគ្រប់គ្រងពិនិត្យរួចហើយ។',
  'Expense request not found or already reviewed.': 'រកមិនឃើញសំណើចំណាយ ឬសំណើនេះត្រូវបានពិនិត្យរួចហើយ។',
  'Risk overview': 'សង្ខេបហានិភ័យ',
  'PAR 30 amount': 'ចំនួនកម្ចីហានិភ័យលើស ៣០ ថ្ងៃ',
  'PAR 30 ratio': 'សមាមាត្រកម្ចីហានិភ័យ ៣០ ថ្ងៃ',
  'Non-performing loans': 'កម្ចីមិនដំណើរការ',
  'Days past due': 'ចំនួនថ្ងៃហួសកំណត់',
  'Risk band': 'កម្រិតហានិភ័យ',
  'CURRENT': 'បច្ចុប្បន្ន',
  'WATCH': 'តាមដាន',
  'HIGH': 'ខ្ពស់',
  'CRITICAL': 'ធ្ងន់ធ្ងរ',
  'Pending access requests': 'សំណើសុំសិទ្ធិដែលកំពុងរង់ចាំ',
  'No pending staff access requests.': 'គ្មានសំណើសុំសិទ្ធិបុគ្គលិកដែលកំពុងរង់ចាំទេ។',
  'Approval limit (USD)': 'កម្រិតអនុម័ត (ដុល្លារ)',
  'Enter an approval limit for this manager.': 'សូមបញ្ចូលកម្រិតអនុម័តសម្រាប់អ្នកគ្រប់គ្រងនេះ។',
  'Set an approval limit for the manager account.': 'កំណត់កម្រិតអនុម័តសម្រាប់គណនីអ្នកគ្រប់គ្រង។',
  'Access request not found or already reviewed.': 'រកមិនឃើញសំណើសុំសិទ្ធិ ឬសំណើនេះត្រូវបានពិនិត្យរួចហើយ។',
  'Staff account approved.': 'បានអនុម័តគណនីបុគ្គលិក។',
  'Staff account rejected.': 'បានបដិសេធគណនីបុគ្គលិក។',
  'Enter all six monthly expense amounts before saving.': 'សូមបញ្ចូលចំនួនចំណាយប្រចាំខែទាំងប្រាំមួយមុនពេលរក្សាទុក។',
  'No active loans are available for risk analysis.': 'គ្មានកម្ចីសកម្មសម្រាប់វិភាគហានិភ័យទេ។',
  'Your account request was submitted. A super-admin must approve it before you can sign in.': 'សំណើគណនីរបស់អ្នកត្រូវបានដាក់ស្នើ។ អ្នកគ្រប់គ្រងប្រព័ន្ធត្រូវអនុម័ត មុនពេលអ្នកអាចចូលបាន។',
  'National ID last 4 digits': 'លេខ ៤ ខ្ទង់ចុងក្រោយនៃអត្តសញ្ញាណប័ណ្ណ',
  District: 'ស្រុក/ខណ្ឌ',
  'Business name': 'ឈ្មោះអាជីវកម្ម',
  'Business type': 'ប្រភេទអាជីវកម្ម',
  'Monthly income (USD)': 'ចំណូលប្រចាំខែ (ដុល្លារ)',
  'Monthly business expenses (USD)': 'ចំណាយអាជីវកម្មប្រចាំខែ (ដុល្លារ)',
  'Monthly household expenses (USD)': 'ចំណាយគ្រួសារប្រចាំខែ (ដុល្លារ)',
  'Existing monthly debt payments (USD)': 'ការសងបំណុលប្រចាំខែដែលមានស្រាប់ (ដុល្លារ)',
  'Monthly business expenses': 'ចំណាយអាជីវកម្មប្រចាំខែ',
  'Existing monthly debt payments': 'ការសងបំណុលប្រចាំខែដែលមានស្រាប់',
  'I consent to MMS storing this profile and financial information.': 'ខ្ញុំយល់ព្រមឱ្យ MMS រក្សាទុកប្រវត្តិរូប និងព័ត៌មានហិរញ្ញវត្ថុនេះ។',
  'Saving profile…': 'កំពុងរក្សាទុកប្រវត្តិរូប…',
  'Save customer profile': 'រក្សាទុកប្រវត្តិរូបអតិថិជន',
  'Customer profile already exists.': 'ប្រវត្តិរូបអតិថិជនមានរួចហើយ។',
  'Edit profile': 'កែសម្រួលប្រវត្តិរូប',
  'Cancel editing': 'បោះបង់ការកែសម្រួល',
  'Personal and contact': 'ព័ត៌មានផ្ទាល់ខ្លួន និងទំនាក់ទំនង',
  'Business and finances': 'អាជីវកម្ម និងហិរញ្ញវត្ថុ',
  'Account email': 'អ៊ីមែលគណនី',
  'ID (last four)': 'អត្តសញ្ញាណប័ណ្ណ (៤ ខ្ទង់ចុងក្រោយ)',
  'Monthly income': 'ចំណូលប្រចាំខែ',
  'Business expenses': 'ចំណាយអាជីវកម្ម',
  'Household expenses': 'ចំណាយគ្រួសារ',
  'Existing debt payments': 'ការសងបំណុលដែលមានស្រាប់',
  'Login email': 'អ៊ីមែលចូលគណនី',
  'Login email and password are managed separately. Updated income and expenses are used for future loan affordability checks; existing applications are not changed.': 'អ៊ីមែល និងពាក្យសម្ងាត់ត្រូវបានគ្រប់គ្រងដោយឡែក។ ចំណូល និងចំណាយដែលបានធ្វើបច្ចុប្បន្នភាពនឹងប្រើសម្រាប់ពិនិត្យលទ្ធភាពសងកម្ចីនាពេលក្រោយ។ ពាក្យស្នើសុំដែលមានស្រាប់មិនត្រូវបានផ្លាស់ប្តូរទេ។',
  'Save profile': 'រក្សាទុកប្រវត្តិរូប',
  'No loan activity yet': 'មិនទាន់មានសកម្មភាពកម្ចីទេ',
  months: 'ខែ',
  'Requested amount': 'ចំនួនទឹកប្រាក់ដែលបានស្នើសុំ',
  'Estimated installment': 'ការបង់រំលស់ប៉ាន់ស្មាន',
  'Monthly repayment': 'ប្រាក់សងប្រចាំខែ',
  'Next installment': 'ការបង់រំលស់បន្ទាប់',
  'Installment amount': 'ចំនួនទឹកប្រាក់បង់រំលស់',
  'Total repayable': 'ចំនួនត្រូវសងសរុប',
  'Total interest': 'ការប្រាក់សរុប',
  'Principal (without interest)': 'ប្រាក់ដើម (មិនរាប់ការប្រាក់)',
  'Principal due': 'ប្រាក់ដើមត្រូវសង',
  'Principal paid': 'ប្រាក់ដើមដែលបានសង',
  'Principal repaid': 'ប្រាក់ដើមដែលបានសង',
  'Interest due': 'ការប្រាក់ត្រូវសង',
  'Total installment': 'ប្រាក់បង់រំលស់សរុប',
  'Total paid': 'ប្រាក់ដែលបានបង់សរុប',
  'Principal part': 'ផ្នែកប្រាក់ដើម',
  'Total amount to repay': 'ចំនួនទឹកប្រាក់សរុបត្រូវសង',
  'Preview repayment': 'មើលការសងប្រាក់ជាមុន',
  'Demo repayment receipt': 'បង្កាន់ដៃសងប្រាក់សាកល្បង',
  'Upload payment receipt': 'បញ្ចូលបង្កាន់ដៃទូទាត់',
  'Upload a PNG, JPEG, WebP image, or PDF, up to 2 MB.': 'បញ្ចូលរូបភាព PNG, JPEG, WebP ឬ PDF ទំហំមិនលើស ២ MB។',
  'Receipt upload required for every repayment. Submitting immediately records a demo repayment and updates your balance; the uploaded proof is not verified.': 'ត្រូវបញ្ចូលបង្កាន់ដៃរាល់ពេលសងប្រាក់។ ការបញ្ជូននឹងកត់ត្រាការសងសាកល្បង និងធ្វើបច្ចុប្បន្នភាពសមតុល្យភ្លាមៗ ប៉ុន្តែឯកសារមិនត្រូវបានផ្ទៀងផ្ទាត់ទេ។',
  'Download uploaded receipt': 'ទាញយកបង្កាន់ដៃដែលបានបញ្ចូល',
  'Receipt number': 'លេខបង្កាន់ដៃ',
  'Loan number': 'លេខកម្ចី',
  'Amount paid': 'ចំនួនទឹកប្រាក់ដែលបានបង់',
  'Print receipt': 'បោះពុម្ពបង្កាន់ដៃ',
  'View receipt': 'មើលបង្កាន់ដៃ',
  'Recorded (demo)': 'បានកត់ត្រា (សាកល្បង)',
  'This receipt confirms a demo ledger entry only; no money was transferred or externally verified.': 'បង្កាន់ដៃនេះបញ្ជាក់តែការកត់ត្រាសាកល្បងប៉ុណ្ណោះ។ មិនមានការផ្ទេរប្រាក់ ឬការផ្ទៀងផ្ទាត់ពីសេវាខាងក្រៅទេ។',
  'The manager-configured annual rate applies to your loan request.': 'អត្រាការប្រាក់ប្រចាំឆ្នាំដែលអ្នកគ្រប់គ្រងបានកំណត់នឹងប្រើសម្រាប់សំណើកម្ចីរបស់អ្នក។',
  'Repay this loan': 'សងកម្ចីនេះ',
  'No balance due': 'គ្មានសមតុល្យត្រូវសង',
  'Not yet disbursed': 'មិនទាន់បញ្ចេញប្រាក់',
  'No active balance': 'គ្មានសមតុល្យកម្ចីសកម្ម',
  'The proposed rate is above the maximum allowed rate.': 'អត្រាដែលបានស្នើខ្ពស់ជាងអត្រាអតិបរមាដែលអនុញ្ញាត។',
  'Monthly repayment estimate': 'ការប៉ាន់ស្មានប្រាក់សងប្រចាំខែ',
  'Calculating…': 'កំពុងគណនា…',
  'Estimated payment exceeds affordability limit.': 'ការបង់ប្រាក់ប៉ាន់ស្មានលើសពីកម្រិតលទ្ធភាពសង។',
  Repaid: 'បានសង',
  Balance: 'សមតុល្យ',
  'Next payment due:': 'ថ្ងៃសងប្រាក់បន្ទាប់៖',
  'Loan request': 'សំណើកម្ចី',
  'Repayment frequency': 'ប្រេកង់សងប្រាក់',
  Monthly: 'ប្រចាំខែ',
  'Every two weeks': 'រៀងរាល់ពីរសប្តាហ៍',
  Weekly: 'ប្រចាំសប្តាហ៍',
  'Requests are checked against your monthly income and expenses, then reviewed by the MFI team.': 'សំណើនឹងត្រូវបានពិនិត្យតាមចំណូល និងចំណាយប្រចាំខែរបស់អ្នក បន្ទាប់មកក្រុមការងារមីក្រូហិរញ្ញវត្ថុនឹងពិនិត្យ។',
  'Submitting…': 'កំពុងបញ្ជូន…',
  'Submit request': 'បញ្ជូនសំណើ',
  'Your message was sent to the manager inbox.': 'សាររបស់អ្នកត្រូវបានផ្ញើទៅប្រអប់សាររបស់អ្នកគ្រប់គ្រង។',
  'Send a message': 'ផ្ញើសារ',
  'Your contact request or feedback is saved in MMS for the manager to review and reply to. It is not sent as an external email.': 'សំណើទំនាក់ទំនង ឬមតិយោបល់របស់អ្នកត្រូវបានរក្សាទុកក្នុង MMS ដើម្បីឱ្យអ្នកគ្រប់គ្រងពិនិត្យ និងឆ្លើយតប។ វាមិនត្រូវបានផ្ញើជាអ៊ីមែលខាងក្រៅទេ។',
  'Message type': 'ប្រភេទសារ',
  'Contact request': 'សំណើទំនាក់ទំនង',
  Feedback: 'មតិយោបល់',
  Subject: 'ប្រធានបទ',
  Message: 'សារ',
  'Sending…': 'កំពុងផ្ញើ…',
  'Send to manager': 'ផ្ញើទៅអ្នកគ្រប់គ្រង',
  'Your messages': 'សាររបស់អ្នក',
  'Loading messages…': 'កំពុងផ្ទុកសារ…',
  'You have not sent a message yet.': 'អ្នកមិនទាន់បានផ្ញើសារទេ។',
  Replied: 'បានឆ្លើយតប',
  Open: 'បើក',
  'Sent': 'បានផ្ញើ',
  'Manager reply': 'ចម្លើយពីអ្នកគ្រប់គ្រង',
  'WELCOME BACK': 'សូមស្វាគមន៍ត្រឡប់មកវិញ',
  'GET STARTED': 'ចាប់ផ្តើម',
  'Sign in to your account': 'ចូលគណនីរបស់អ្នក',
  'Create your account': 'បង្កើតគណនីរបស់អ្នក',
  'Enter your details to continue to your workspace.': 'បញ្ចូលព័ត៌មានរបស់អ្នកដើម្បីបន្តទៅកាន់ប្រព័ន្ធការងារ។',
  'Create your customer profile to request and track loans.': 'បង្កើតប្រវត្តិរូបអតិថិជនដើម្បីស្នើសុំ និងតាមដានកម្ចី។',
  'Account access': 'ការចូលប្រើគណនី',
  'Log in': 'ចូល',
  'Sign up': 'ចុះឈ្មោះ',
  'Email address': 'អាសយដ្ឋានអ៊ីមែល',
  Password: 'ពាក្យសម្ងាត់',
  'Enter your password': 'បញ្ចូលពាក្យសម្ងាត់របស់អ្នក',
  'At least 12 characters': 'យ៉ាងតិច ១២ តួអក្សរ',
  'Demo account: manager@demo.mms · Demo@12345': 'គណនីសាកល្បង៖ manager@demo.mms · Demo@12345',
  'Your customer account is ready immediately. You can apply for loans and track only your own account.': 'គណនីអតិថិជនរបស់អ្នករួចរាល់ភ្លាមៗ។ អ្នកអាចស្នើសុំកម្ចី និងតាមដានតែគណនីផ្ទាល់ខ្លួន។',
  'Secure access · MMS Phnom Penh': 'ការចូលប្រើមានសុវត្ថិភាព · MMS ភ្នំពេញ',
  'Growing together': 'រីកចម្រើនជាមួយគ្នា',
  'Small businesses.': 'អាជីវកម្មខ្នាតតូច។',
  'Bigger possibilities.': 'ឱកាសកាន់តែធំ។',
  'Thoughtful financial tools to support local businesses and the communities around them.': 'ឧបករណ៍ហិរញ្ញវត្ថុដែលគិតគូរដើម្បីគាំទ្រអាជីវកម្មក្នុងតំបន់ និងសហគមន៍ជុំវិញ។',
  'Supporting local business across Phnom Penh': 'គាំទ្រអាជីវកម្មក្នុងតំបន់ទូទាំងភ្នំពេញ',
  'Your full name': 'ឈ្មោះពេញរបស់អ្នក',
  'Shop, market stall, cafe…': 'ហាង តូបផ្សារ ឬហាងកាហ្វេ…',
  'Cannot reach the API. Start the backend server, then try again.': 'មិនអាចភ្ជាប់ទៅ API បានទេ។ សូមចាប់ផ្តើម backend រួចសាកល្បងម្ដងទៀត។',
  'The server returned an invalid response. Check that the backend is running.': 'ម៉ាស៊ីនមេបានត្រឡប់ការឆ្លើយតបមិនត្រឹមត្រូវ។ សូមពិនិត្យថា backend កំពុងដំណើរការ។',
  'The server could not complete this request. Check that the backend can connect to its database.': 'ម៉ាស៊ីនមេមិនអាចបញ្ចប់សំណើនេះបានទេ។ សូមពិនិត្យការតភ្ជាប់ backend ទៅមូលដ្ឋានទិន្នន័យ។',
  'Too many sign-up attempts. Please wait 15 minutes before trying again.': 'អ្នកបានសាកល្បងចុះឈ្មោះច្រើនដងពេក។ សូមរង់ចាំ ១៥ នាទី មុនពេលសាកល្បងម្ដងទៀត។',
  'Enter your password. For demo accounts, use Demo@12345.': 'សូមបញ្ចូលពាក្យសម្ងាត់។ សម្រាប់គណនីសាកល្បង ប្រើ Demo@12345។',
  'Total customers': 'អតិថិជនសរុប',
  'Active loans': 'កម្ចីសកម្ម',
  'Outstanding principal': 'ប្រាក់ដើមនៅសល់',
  'Repayments received': 'ប្រាក់សងដែលទទួលបាន',
  'Amount': 'ចំនួនទឹកប្រាក់',
  'Annual rate': 'អត្រាការប្រាក់ប្រចាំឆ្នាំ',
  'Disbursed': 'បានបញ្ចេញ',
  'Next due': 'ថ្ងៃកំណត់បន្ទាប់',
  'Last repayment': 'ការសងចុងក្រោយ',
  'Interest paid': 'ការប្រាក់ដែលបានសង',
  'Actions': 'សកម្មភាព',
  'Not disbursed': 'មិនទាន់បញ្ចេញប្រាក់',
  'Scheduled interest': 'ការប្រាក់តាមកាលវិភាគ',
  'Interest repaid': 'ការប្រាក់ដែលបានសង',
  'Repayment schedule': 'តារាងសងប្រាក់',
  'Due date': 'កាលបរិច្ឆេទកំណត់',
  'Interest': 'ការប្រាក់',
  'No repayment schedule yet.': 'មិនទាន់មានតារាងសងប្រាក់ទេ។',
  'Disburse': 'បញ្ចេញប្រាក់',
  'Done': 'រួចរាល់',
  'Select a customer': 'ជ្រើសរើសអតិថិជន',
  'Enter a loan purpose': 'បញ្ចូលគោលបំណងកម្ចី',
  'Customer': 'អតិថិជន',
  'Affordability override reason (only if required)': 'មូលហេតុលើកលែងការវាយតម្លៃលទ្ធភាពសង (បើចាំបាច់)',
  'First installment': 'ការបង់រំលស់លើកដំបូង',
  'Monthly equivalent': 'សមមូលប្រចាំខែ',
  'Affordability': 'លទ្ធភាពសង',
  'Pass': 'ឆ្លង',
  'Preview schedule': 'មើលតារាងសងប្រាក់ជាមុន',
  'Submit application': 'បញ្ជូនពាក្យស្នើសុំ',
  'Payment provider': 'អ្នកផ្តល់សេវាទូទាត់',
  'Customer instructions': 'សេចក្តីណែនាំសម្រាប់អតិថិជន',
  'Remove the current QR code': 'លុប QR បច្ចុប្បន្ន',
  'Save payment details': 'រក្សាទុកព័ត៌មានទូទាត់',
  'Payment details saved.': 'បានរក្សាទុកព័ត៌មានទូទាត់។',
  'Cash': 'សាច់ប្រាក់',
  'Bank transfer': 'ផ្ទេរតាមធនាគារ',
  'Mobile wallet': 'កាបូបលុយចល័ត',
  'Optional for cash payments': 'មិនចាំបាច់សម្រាប់សាច់ប្រាក់ទេ',
  'Required for transfer or wallet': 'ត្រូវការសម្រាប់ការផ្ទេរ ឬកាបូបលុយ',
  'Outstanding balance:': 'សមតុល្យនៅសល់៖',
  'Payments are applied to interest first, then principal.': 'ប្រាក់សងត្រូវបានបែងចែកទៅការប្រាក់ជាមុន បន្ទាប់មកទៅប្រាក់ដើម។',
  'Payment date': 'កាលបរិច្ឆេទទូទាត់',
  'Save payment': 'រក្សាទុកការទូទាត់',
  'Payment recorded successfully.': 'បានកត់ត្រាការទូទាត់ដោយជោគជ័យ។',
  'Record payment ·': 'កត់ត្រាការសងប្រាក់ ·',
  'Payment method': 'វិធីសាស្ត្រទូទាត់',
  'Transaction reference': 'លេខយោងប្រតិបត្តិការ',
  'Interest income': 'ចំណូលការប្រាក់',
  'Overdue loans': 'កម្ចីហួសកាលកំណត់',
  'PAR > 30 days': 'កម្ចីហួសកំណត់លើស ៣០ ថ្ងៃ',
  'Non-performing (>90d)': 'កម្ចីមិនដំណើរការ (លើស ៩០ ថ្ងៃ)',
  'Warning:': 'ការព្រមាន៖',
  'loan(s) overdue.': 'កម្ចីហួសកាលកំណត់។',
  Code: 'លេខកូដ',
  'CBC': 'CBC',
  Name: 'ឈ្មោះ',
  Registered: 'បានចុះឈ្មោះ',
  'Search name, phone, code': 'ស្វែងរកតាមឈ្មោះ លេខទូរស័ព្ទ ឬលេខកូដ',
  'Customer messages': 'សាររបស់អតិថិជន',
  'Review customer contact requests and feedback, then reply here in the dashboard.': 'ពិនិត្យសំណើទំនាក់ទំនង និងមតិយោបល់របស់អតិថិជន រួចឆ្លើយតបនៅទីនេះ។',
  'Previous manager reply': 'ចម្លើយមុនរបស់អ្នកគ្រប់គ្រង',
  'Reply to customer': 'ឆ្លើយតបទៅអតិថិជន',
  "Write a reply visible in the customer's portal": 'សរសេរចម្លើយដែលអតិថិជនអាចមើលឃើញក្នុងផ្ទាំងរបស់ពួកគេ',
  'Save reply': 'រក្សាទុកចម្លើយ',
  'Your reply was saved.': 'ចម្លើយរបស់អ្នកត្រូវបានរក្សាទុក។',
  'Monthly customer income': 'ចំណូលប្រចាំខែរបស់អតិថិជន',
  'Monthly obligations': 'កាតព្វកិច្ចប្រចាំខែ',
  'Total disposable income': 'ប្រាក់ចំណូលដែលនៅសល់សរុប',
  'No income records found.': 'រកមិនឃើញកំណត់ត្រាចំណូលទេ។',
  'Search customer or business': 'ស្វែងរកអតិថិជន ឬអាជីវកម្ម',
  'Add customer income record': 'បន្ថែមកំណត់ត្រាចំណូលអតិថិជន',
  'Income record added': 'បានបន្ថែមកំណត់ត្រាចំណូល',
  'Business expense': 'ចំណាយអាជីវកម្ម',
  'Household': 'គ្រួសារ',
  'Debt payment': 'ការសងបំណុល',
  'Disposable': 'ប្រាក់នៅសល់',
  'Complete the customer and income fields': 'សូមបំពេញព័ត៌មានអតិថិជន និងចំណូលទាំងអស់',
  'Customer consent is required': 'ត្រូវការការយល់ព្រមពីអតិថិជន',
  'Customer has given consent to record this income information': 'អតិថិជនបានយល់ព្រមឱ្យកត់ត្រាព័ត៌មានចំណូលនេះ',
  'Save income record': 'រក្សាទុកកំណត់ត្រាចំណូល',
  'Add income record': 'បន្ថែមកំណត់ត្រាចំណូល',
  'Cancel': 'បោះបង់',
  Status: 'ស្ថានភាព',
  History: 'ប្រវត្តិ',
  'Hide history': 'លាក់ប្រវត្តិ',
  Approve: 'អនុម័ត',
  Reject: 'បដិសេធ',
  'Loan application submitted': 'បានបញ្ជូនពាក្យស្នើសុំកម្ចី',
  'Loan approved.': 'បានអនុម័តកម្ចី។',
  'Loan marked REJECTED.': 'ស្ថានភាពកម្ចីត្រូវបានកំណត់ជា «បានបដិសេធ»។',
  'Payments received': 'ប្រាក់សងដែលបានទទួល',
  Date: 'កាលបរិច្ឆេទ',
  Receipt: 'បង្កាន់ដៃ',
  Reference: 'លេខយោង',
  Method: 'វិធីសាស្ត្រ',
  'Customer not found': 'រកមិនឃើញអតិថិជនទេ',
  'Select customer': 'ជ្រើសរើសអតិថិជន',
  'Disposable income': 'ប្រាក់ចំណូលនៅសល់',
  'Manager payment QR': 'QR ទូទាត់របស់អ្នកគ្រប់គ្រង',
  "This demo displays the manager's payment details and QR code. No bank or payment service is connected.": 'ការសាកល្បងនេះបង្ហាញព័ត៌មានទូទាត់ និង QR របស់អ្នកគ្រប់គ្រងប៉ុណ្ណោះ។ មិនមានការតភ្ជាប់ទៅធនាគារ ឬសេវាទូទាត់ទេ។',
  'The manager has not uploaded a payment QR code yet.': 'អ្នកគ្រប់គ្រងមិនទាន់បានបញ្ចូល QR ទូទាត់ទេ។',
  'Demo only: confirming below immediately records a loan repayment. It does not transfer money or verify an external payment.': 'សម្រាប់សាកល្បងប៉ុណ្ណោះ៖ ការបញ្ជាក់ខាងក្រោមនឹងកត់ត្រាការសងកម្ចីភ្លាមៗ។ វាមិនផ្ទេរប្រាក់ ឬផ្ទៀងផ្ទាត់ការទូទាត់ខាងក្រៅទេ។',
  'Record a demo repayment': 'កត់ត្រាការសងប្រាក់សាកល្បង',
  'You have no active loans to repay.': 'អ្នកមិនមានកម្ចីសកម្មសម្រាប់សងទេ។',
  'Demo repayment': 'ការសងប្រាក់សាកល្បង',
  'No money was transferred.': 'មិនមានការផ្ទេរប្រាក់ទេ។',
  'Complete demo repayment': 'បញ្ចប់ការសងប្រាក់សាកល្បង',
  'Repayment history': 'ប្រវត្តិសងប្រាក់',
  'No repayments have been recorded.': 'មិនទាន់មានការសងប្រាក់ត្រូវបានកត់ត្រាទេ។',
  'Manage the payment details and QR code shown to customers. Customer confirmations are demo-only and do not process money.': 'គ្រប់គ្រងព័ត៌មានទូទាត់ និង QR ដែលបង្ហាញដល់អតិថិជន។ ការបញ្ជាក់របស់អតិថិជនគឺសម្រាប់សាកល្បង និងមិនដំណើរការប្រាក់ទេ។',
  'Account name': 'ឈ្មោះគណនី',
  'Account number': 'លេខគណនី',
  'QR image (PNG, JPEG, or WebP; max 2 MB)': 'រូបភាព QR (PNG, JPEG ឬ WebP; អតិបរមា ២ MB)',
  'Not configured': 'មិនទាន់កំណត់',
  'recorded. No money was transferred.': 'ត្រូវបានកត់ត្រា។ មិនមានការផ្ទេរប្រាក់ទេ។',
  "Manager's payment QR code": 'កូដ QR ទូទាត់របស់អ្នកគ្រប់គ្រង',
  'Business expense (USD)': 'ចំណាយអាជីវកម្ម (ដុល្លារ)',
  'Household expense (USD)': 'ចំណាយគ្រួសារ (ដុល្លារ)',
  'Existing debt payment (USD)': 'ការសងបំណុលដែលមានស្រាប់ (ដុល្លារ)',
  'Microfinance management': 'ការគ្រប់គ្រងមីក្រូហិរញ្ញវត្ថុ',
  'Illustration of a local shop owner growing a business': 'រូបភាពម្ចាស់ហាងក្នុងស្រុកកំពុងអភិវឌ្ឍអាជីវកម្ម',
  'Primary navigation': 'ការរុករកចម្បង',
  'Customer navigation': 'ការរុករកអតិថិជន',
  'Payment QR preview': 'មើល QR ទូទាត់ជាមុន',
  'Switch to Khmer': 'ប្តូរទៅភាសាខ្មែរ',
  'Switch to English': 'ប្តូរទៅភាសាអង់គ្លេស',
  'Choose language': 'ជ្រើសរើសភាសា',
  'CASH': 'សាច់ប្រាក់',
  'BANK_TRANSFER': 'ផ្ទេរតាមធនាគារ',
  'MOBILE_WALLET': 'កាបូបលុយចល័ត',
  'DEMO': 'សាកល្បង',
  'PAID': 'បានបង់',
  'PARTIAL': 'បានបង់មួយផ្នែក',
  'PENDING': 'កំពុងរង់ចាំ',
  'LATE': 'យឺត',
  'CLEAR': 'គ្មានបញ្ហា',
  'FLAGGED': 'មានសញ្ញាហានិភ័យ',
  'REVIEW': 'ត្រូវពិនិត្យ',
  'NOT_CHECKED': 'មិនទាន់ត្រួតពិនិត្យ',
  SUBMITTED: 'បានដាក់ស្នើ',
  APPROVED: 'បានអនុម័ត',
  REJECTED: 'បានបដិសេធ',
  ACTIVE: 'សកម្ម',
  OVERDUE: 'ហួសកាលកំណត់',
  NON_PERFORMING: 'មិនដំណើរការ',
  CLOSED: 'បានបិទ',
  WRITTEN_OFF: 'បានលុបចេញពីបញ្ជី',
  CUSTOMER: 'អតិថិជន',
  MANAGER: 'អ្នកគ្រប់គ្រង',
  SUPER_ADMIN: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ',
  LOAN_OFFICER: 'មន្ត្រីឥណទាន',
  CASHIER: 'អ្នកគិតលុយ',
  ACCOUNTANT: 'គណនេយ្យករ',
  RISK_OFFICER: 'មន្ត្រីគ្រប់គ្រងហានិភ័យ',
  AUDITOR: 'សវនករ',
  'Invalid credentials': 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ',
  'An account with this email already exists.': 'មានគណនីប្រើអ៊ីមែលនេះរួចហើយ។',
  'Customer profile not found.': 'រកមិនឃើញប្រវត្តិរូបអតិថិជនទេ។',
  'Loan not found.': 'រកមិនឃើញកម្ចីទេ។',
  'Loan is not active.': 'កម្ចីនេះមិនសកម្មទេ។',
  'Loan is not awaiting review': 'កម្ចីនេះមិនរង់ចាំការពិនិត្យទេ',
  'Only reviewer-approved loans can be disbursed': 'អាចបញ្ចេញប្រាក់បានតែកម្ចីដែលអ្នកពិនិត្យបានអនុម័តប៉ុណ្ណោះ',
  'Customer consent missing': 'ខ្វះការយល់ព្រមពីអតិថិជន',
  'Unauthorized': 'មិនមានសិទ្ធិចូលប្រើ',
  'Your account is waiting for super-admin approval.': 'គណនីរបស់អ្នកកំពុងរង់ចាំការអនុម័តពីអ្នកគ្រប់គ្រងប្រព័ន្ធ។',
  'Forbidden for your role': 'តួនាទីរបស់អ្នកមិនមានសិទ្ធិប្រើមុខងារនេះទេ',
  'Server error': 'មានបញ្ហានៅម៉ាស៊ីនមេ',
  'Image must be 2 MB or smaller.': 'ទំហំរូបភាពត្រូវតែ ២ MB ឬតិចជាងនេះ។',
  'Invalid image upload.': 'ការបញ្ចូលរូបភាពមិនត្រឹមត្រូវ។',
  'Uploaded file must be 2 MB or smaller.': 'ឯកសារដែលបញ្ចូលត្រូវមានទំហំ ២ MB ឬតិចជាងនេះ។',
  'Invalid receipt upload.': 'ការបញ្ចូលបង្កាន់ដៃមិនត្រឹមត្រូវទេ។',
  'Upload a payment receipt to continue.': 'សូមបញ្ចូលបង្កាន់ដៃទូទាត់ដើម្បីបន្ត។',
  'Receipt must be a PNG, JPEG, WebP image, or PDF.': 'បង្កាន់ដៃត្រូវជារូបភាព PNG, JPEG, WebP ឬ PDF។',
  'The manager has not configured a payment QR code yet.': 'អ្នកគ្រប់គ្រងមិនទាន់បានកំណត់ QR ទូទាត់ទេ។',
  'Choose a new QR image or remove the current one, not both.': 'សូមជ្រើសរើសរូបភាព QR ថ្មី ឬលុបរូបភាពបច្ចុប្បន្ន។ មិនអាចធ្វើទាំងពីរបានទេ។',
  'QR image must be a PNG, JPEG, or WebP image.': 'រូបភាព QR ត្រូវតែជាទម្រង់ PNG, JPEG ឬ WebP។',
  'This transaction reference is already recorded.': 'លេខយោងប្រតិបត្តិការនេះត្រូវបានកត់ត្រារួចហើយ។',
};
const useLanguage = () => useContext(LANGUAGE);
const useT = () => {
  const { lang } = useLanguage();
  return value => lang === 'km' ? KM[value] || value : value;
};
const downloadReceiptAttachment = async (api, path) => {
  const file = await api(path);
  const binary = atob(file.content);
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  const extension = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[file.mimeType] || 'bin';
  const url = URL.createObjectURL(new Blob([bytes], { type: file.mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${file.receiptNo}.${extension}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const useDate = () => {
  const { lang } = useLanguage();
  return (value, includeTime = true) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Invalid Date';
    const locale = lang === 'km' ? 'km-KH-u-nu-latn' : 'en-US';
    return new Intl.DateTimeFormat(locale, includeTime
      ? { dateStyle: 'medium', timeStyle: 'short' }
      : { dateStyle: 'medium' }).format(date);
  };
};
function LanguageFlag({ language }) {
  return <svg viewBox="0 0 30 20" aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[2px] shadow-sm">
    {language === 'km' ? <>
      <rect width="30" height="20" fill="#032EA1" />
      <rect y="5" width="30" height="10" fill="#E00025" />
      <path fill="#fff" d="M5 15h20v1H5zm2-1h16v1H7zm2-5h12v5H9zm2-2h8v2h-8zm2-2h4v2h-4zm-2 5h2v2h-2zm6 0h2v2h-2z" />
    </> : <>
      <rect width="30" height="20" fill="#fff" />
      <rect x="12" width="6" height="20" fill="#C8102E" />
      <rect y="7" width="30" height="6" fill="#C8102E" />
    </>}
    <rect x=".25" y=".25" width="29.5" height="19.5" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth=".5" />
  </svg>;
}
function LanguageToggle({ variant = 'light' }) {
  const { lang, setLang } = useLanguage();
  const t = useT();
  const dark = variant === 'dark';
  const options = [
    { code: 'en', label: 'English' },
    { code: 'km', label: 'ខ្មែរ' }
  ];
  return <div role="group" aria-label={t('Choose language')} className={`inline-flex shrink-0 items-center gap-1 rounded-lg border p-1 ${dark ? 'border-white/20 bg-white/10' : 'border-slate-200 bg-slate-100'}`}>
    {options.map(option => <button
      key={option.code}
      type="button"
      aria-pressed={lang === option.code}
      onClick={() => setLang(option.code)}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${lang === option.code
        ? 'bg-white text-navy shadow-sm'
        : dark ? 'text-white/80 hover:bg-white/10 hover:text-white' : 'text-slate-600 hover:bg-white hover:text-navy'}`}
    >
      <LanguageFlag language={option.code} />
      <span>{option.label}</span>
    </button>)}
  </div>;
}
const RATE = 4100; // KHR per USD, demo only; will move to Settings
export default function App() {
  const [s, setS] = useState(() => JSON.parse(localStorage.getItem('mms') || 'null')), [tab, setTab] = useState('dash'), [lang, setLangState] = useState(() => localStorage.getItem('mms-language') === 'km' ? 'km' : 'en'), [cur, setCur] = useState('USD');
  const setLang = value => { localStorage.setItem('mms-language', value); setLangState(value); };
  useEffect(() => { document.documentElement.lang = lang === 'km' ? 'km' : 'en'; }, [lang]);
  const languagePage = content => <LANGUAGE.Provider value={{ lang, setLang }}>{content}</LANGUAGE.Provider>;
  const t = value => lang === 'km' ? KM[value] || value : value;
  const api = useCallback(async (path, opt = {}) => {
    const isFormData = opt.body instanceof FormData;
    const headers = { Authorization: 'Bearer ' + s?.token, ...opt.headers };
    if (opt.body && !isFormData) headers['Content-Type'] = 'application/json';
    const r = await fetch('/api' + path, { ...opt, headers, body: opt.body ? (isFormData ? opt.body : JSON.stringify(opt.body)) : undefined });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    return j;
  }, [s]);
  const money = v => cur === 'USD' ? `$${Number(v).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : `៛${Math.round(v * RATE).toLocaleString()}`;
  const updateCustomerName = name => setS(current => {
    const updated = { ...current, user: { ...current.user, name } };
    localStorage.setItem('mms', JSON.stringify(updated));
    return updated;
  });
  if (!s) return languagePage(<Login onLogin={x => { localStorage.setItem('mms', JSON.stringify(x)); setS(x); }} />);
  if (s.user.role === 'CUSTOMER') return languagePage(<CustomerPortal api={api} money={money} user={s.user} onProfileChange={updateCustomerName} onLogout={() => { localStorage.removeItem('mms'); setS(null); }} />);
  const tabs = ['dash', 'cust', 'income', 'loans'];
  if (['MANAGER', 'ACCOUNTANT', 'SUPER_ADMIN'].includes(s.user.role)) tabs.push('spending');
  if (s.user.role === 'ACCOUNTANT') tabs.push('risk');
  if (s.user.role === 'SUPER_ADMIN') tabs.push('accessRequests');
  if (['MANAGER', 'SUPER_ADMIN'].includes(s.user.role)) tabs.push('requests', 'messages', 'paymentSettings');
  return languagePage(<div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
    <aside className="bg-navy text-white p-3 md:w-56 md:shrink-0 md:p-4 flex flex-col gap-2">
      <div className="font-semibold text-teal md:mb-4">MMS · Phnom Penh</div>
      <nav className="flex items-center gap-2 overflow-x-auto pb-1 md:flex-col md:items-stretch md:overflow-visible md:pb-0" aria-label={t('Primary navigation')}>
        {tabs.map(k => <button key={k} onClick={() => setTab(k)} className={`shrink-0 whitespace-nowrap text-left px-3 py-2 rounded ${tab === k ? 'bg-teal' : 'hover:bg-white/10'}`}>{t(T[lang][k])}</button>)}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 md:mt-auto md:flex-col md:items-stretch">
        <div className="text-xs opacity-70">{s.user.name} · {t(s.user.role)}</div>
        <div className="flex items-center gap-2"><LanguageToggle variant="dark" /><button className="text-xs underline" onClick={() => { localStorage.removeItem('mms'); setS(null); }}>{t('Logout')}</button></div>
      </div>
    </aside>
    <main className="min-w-0 flex-1 p-4 md:p-8">
      <div className="flex justify-end gap-2 mb-4 text-sm"><button onClick={() => setCur(cur === 'USD' ? 'KHR' : 'USD')} className="border px-2 rounded">{cur}</button></div>
      <p className="text-xs bg-amber-50 border border-amber-200 text-amber-800 p-2 rounded mb-4">{t('Sample data. Rates, fees and capital figures are illustrative and must be confirmed against current NBC requirements.')}</p>
      {tab === 'dash' && <Dash api={api} money={money} />}{tab === 'cust' && <Customers api={api} />}{tab === 'income' && <Income api={api} money={money} role={s.user.role} />}{tab === 'loans' && <Loans api={api} money={money} role={s.user.role} />}
      {tab === 'risk' && s.user.role === 'ACCOUNTANT' && <RiskDashboard api={api} money={money} />}
      {tab === 'spending' && ['MANAGER', 'ACCOUNTANT', 'SUPER_ADMIN'].includes(s.user.role) && <CompanySpending api={api} money={money} role={s.user.role} />}
      {tab === 'requests' && ['MANAGER', 'SUPER_ADMIN'].includes(s.user.role) && <ManagerExpenseRequests api={api} money={money} />}
      {tab === 'accessRequests' && s.user.role === 'SUPER_ADMIN' && <AccessRequests api={api} />}
      {tab === 'messages' && ['MANAGER', 'SUPER_ADMIN'].includes(s.user.role) && <ManagerInbox api={api} />}{tab === 'paymentSettings' && ['MANAGER', 'SUPER_ADMIN'].includes(s.user.role) && <ManagerPaymentSettings api={api} />}
    </main></div>);
}
function CustomerPortal({ api, money, user, onProfileChange, onLogout }) {
    const t = useT();
    const [tab, setTab] = useState('overview'), [data, setData] = useState(null), [error, setError] = useState(''), [message, setMessage] = useState(''), [showForm, setShowForm] = useState(false), [repaymentLoanId, setRepaymentLoanId] = useState('');
    const load = useCallback(async () => {
      try { setData(await api('/customer/dashboard')); setError(''); }
      catch (e) { setError(e.message); }
    }, [api]);
    useEffect(() => { load(); }, [load]);
    const loans = data?.loans || [];
    const totalPaid = loans.reduce((sum, loan) => sum + Number(loan.totalPaid), 0);
    const outstanding = loans.reduce((sum, loan) => sum + Number(loan.outstandingBalance), 0);
    const monthlyDisposable = data?.customer ? Number(data.customer.monthlyIncomeUsd) - Number(data.customer.monthlyExpenseUsd) - Number(data.customer.householdExpenseUsd) - Number(data.customer.existingDebtPaymentUsd) : 0;
    const submitLoan = async body => {
      try {
        await api('/customer/loans', { method: 'POST', body });
        setMessage('Your loan request has been submitted for review.');
        setShowForm(false);
        setTab('loans');
        await load();
      } catch (e) {
        setMessage('');
        throw e;
      }
    };
    const completeProfile = async profile => {
      await api('/customer/profile', { method: 'POST', body: profile });
      setMessage('Your customer profile is ready.');
      await load();
    };
    const updateProfile = async profile => {
      const updated = await api('/customer/profile', { method: 'PATCH', body: profile });
      setData(current => ({ ...current, customer: { ...current.customer, ...updated, fullName: updated.fullNameEn } }));
      onProfileChange(updated.fullNameEn);
      setMessage('Your profile was updated. Current loan applications were not changed.');
    };
    const uploadProfilePhoto = async file => {
      const body = new FormData();
      body.append('photo', file);
      const result = await api('/customer/profile/photo', { method: 'PUT', body });
      setData(current => current?.customer
        ? { ...current, customer: { ...current.customer, profileImage: result.profileImage } }
        : current);
      setMessage('Profile photo updated successfully.');
    };
    const tabs = [['overview', 'Overview'], ['profile', 'Profile & settings'], ['loans', 'My loans'], ['repayments', 'Repayments'], ['finances', 'Income & expenses'], ['contact', 'Contact manager']];
    return <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-navy text-white px-4 md:px-8 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {data?.customer?.profileImage && <img src={data.customer.profileImage} alt="" className="h-10 w-10 rounded-full border border-white/30 object-cover" />}
            <div><div className="font-semibold text-teal">MMS · {t('Customer portal')}</div><div className="text-xs text-white/70 mt-1">{t('Welcome,')} {user.name}</div></div>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label={t('Customer navigation')}>
            {tabs.map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`px-3 py-2 rounded text-sm ${tab === key ? 'bg-teal text-white' : 'text-white/80 hover:bg-white/10'}`}>{t(label)}</button>)}
            <LanguageToggle variant="dark" />
            <button onClick={onLogout} className="px-3 py-2 rounded text-sm underline text-white/80">{t('Log out')}</button>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-4 md:p-8">
        <div className="mb-6"><h1 className="text-2xl font-semibold text-navy">{t(data && !data.customer ? 'Complete your customer profile' : tab === 'overview' ? 'Your dashboard' : tab === 'profile' ? 'Profile & settings' : tab === 'loans' ? 'Your loans' : tab === 'repayments' ? 'Loan repayments' : tab === 'contact' ? 'Contact the manager' : 'Your monthly finances')}</h1>
          <p className="text-sm text-slate-500 mt-1">{data?.customer ? <>{data.customer.businessName} · {t('View your own financial information and loan activity.')}</> : t('Add your business and monthly financial details to get started.')}</p></div>
        {error && <p role="alert" className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-sm text-red-700">{t(error)}</p>}
        {message && <p role="status" className="mb-4 p-3 rounded border border-teal/20 bg-teal/5 text-sm text-navy">{t(message)}</p>}
        {!data && !error && <p className="text-sm text-slate-500">{t('Loading your account…')}</p>}
        {data && !data.customer && <CustomerProfileForm name={user.name} onSubmit={completeProfile} />}
        {data?.customer && tab === 'overview' && <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-teal"><div className="text-xs text-slate-500">{t('Loan applications')}</div><div className="text-2xl font-semibold text-navy">{loans.length}</div></div>
            <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-sky-500"><div className="text-xs text-slate-500">{t('Loan repayments recorded')}</div><div className="text-xl font-semibold text-navy">{money(totalPaid)}</div></div>
            <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-amber-400"><div className="text-xs text-slate-500">{t('Outstanding loan balance')}</div><div className="text-xl font-semibold text-navy">{money(outstanding)}</div></div>
            <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-indigo-400"><div className="text-xs text-slate-500">{t('Monthly disposable income')}</div><div className={`text-xl font-semibold ${monthlyDisposable < 0 ? 'text-red-600' : 'text-navy'}`}>{money(monthlyDisposable)}</div></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3"><h2 className="text-lg font-semibold text-navy">{t('Recent loan activity')}</h2><button className="bg-teal text-white px-4 py-2 rounded text-sm" onClick={() => { setMessage(''); setShowForm(!showForm); }}>{t('Request a loan')}</button></div>
          {showForm && <CustomerLoanForm api={api} money={money} onSubmit={submitLoan} />}
          <CustomerLoanList loans={loans.slice(0, 5)} money={money} onRepay={loanId => { setRepaymentLoanId(loanId); setTab('repayments'); }} />
        </>}
        {data?.customer && tab === 'loans' && <>
          <div className="flex justify-end mb-3"><button className="bg-teal text-white px-4 py-2 rounded text-sm" onClick={() => { setMessage(''); setShowForm(!showForm); }}>{t('Request a loan')}</button></div>
          {showForm && <CustomerLoanForm api={api} money={money} onSubmit={submitLoan} />}
          <CustomerLoanList loans={loans} money={money} onRepay={loanId => { setRepaymentLoanId(loanId); setTab('repayments'); }} />
        </>}
        {data?.customer && tab === 'repayments' && <CustomerPayments api={api} loans={loans} money={money} initialLoanId={repaymentLoanId} onPaymentComplete={load} />}
        {data?.customer && tab === 'finances' && <div className="bg-white rounded-xl shadow-sm border p-5 md:p-7">
          <p className="text-sm text-slate-500 mb-5">{t('Your monthly figures provided with your customer profile.')}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[['Monthly income', data.customer.monthlyIncomeUsd], ['Business expenses', data.customer.monthlyExpenseUsd], ['Household expenses', data.customer.householdExpenseUsd], ['Existing debt payments', data.customer.existingDebtPaymentUsd]].map(([label, amount]) =>
              <div key={label} className="rounded-lg bg-slate-50 border p-4"><div className="text-xs text-slate-500">{t(label)}</div><div className="mt-1 text-lg font-semibold text-navy">{money(amount)}</div></div>)}
          </div>
          <div className="mt-5 rounded-lg bg-teal/5 border border-teal/20 p-4"><div className="text-xs text-slate-500">{t('Estimated monthly disposable income')}</div><div className={`mt-1 text-xl font-semibold ${monthlyDisposable < 0 ? 'text-red-600' : 'text-teal'}`}>{money(monthlyDisposable)}</div></div>
        </div>}
        {data?.customer && tab === 'profile' && <CustomerSettings profile={data.customer} money={money} onSave={updateProfile} onPhotoUpload={uploadProfilePhoto} />}
        {data?.customer && tab === 'contact' && <CustomerMessages api={api} />}
      </main>
    </div>;
}
function CustomerProfileForm({ name, onSubmit }) {
    const t = useT();
    const [form, setForm] = useState({ fullNameEn: name, fullNameKm: '', phone: '', nationalIdLast4: '', district: '', businessName: '', businessType: '', monthlyIncomeUsd: '', monthlyExpenseUsd: '', householdExpenseUsd: '0', existingDebtPaymentUsd: '0', consentGiven: false });
    const [error, setError] = useState(''), [loading, setLoading] = useState(false);
    const set = (key, value) => setForm(v => ({ ...v, [key]: value }));
    const submit = async e => {
      e.preventDefault(); setError(''); setLoading(true);
      try { await onSubmit(form); } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    };
    return <form onSubmit={submit} className="bg-white rounded-xl shadow-sm border p-4 md:p-6 grid sm:grid-cols-2 gap-3">
      <h2 className="sm:col-span-2 text-lg font-semibold text-navy">{t('Customer profile')}</h2>
      <label className="text-sm">{t('Full name')}<input required minLength="2" className="border w-full p-2 rounded mt-1" value={form.fullNameEn} onChange={e => set('fullNameEn', e.target.value)} /></label>
      <label className="text-sm">{t('Khmer name')}<input className="border w-full p-2 rounded mt-1" value={form.fullNameKm} onChange={e => set('fullNameKm', e.target.value)} /></label>
      <label className="text-sm">{t('Phone')}<input required className="border w-full p-2 rounded mt-1" placeholder="012345678" value={form.phone} onChange={e => set('phone', e.target.value)} /></label>
      <label className="text-sm">{t('National ID last 4 digits')}<input required pattern="[0-9]{4}" maxLength="4" className="border w-full p-2 rounded mt-1" value={form.nationalIdLast4} onChange={e => set('nationalIdLast4', e.target.value)} /></label>
      <label className="text-sm">{t('District')}<input className="border w-full p-2 rounded mt-1" value={form.district} onChange={e => set('district', e.target.value)} /></label>
      <label className="text-sm">{t('Business name')}<input required minLength="2" className="border w-full p-2 rounded mt-1" value={form.businessName} onChange={e => set('businessName', e.target.value)} /></label>
      <label className="text-sm">{t('Business type')}<input required minLength="2" className="border w-full p-2 rounded mt-1" value={form.businessType} onChange={e => set('businessType', e.target.value)} /></label>
      <label className="text-sm">{t('Monthly income (USD)')}<input required type="number" min="0.01" step="0.01" className="border w-full p-2 rounded mt-1" value={form.monthlyIncomeUsd} onChange={e => set('monthlyIncomeUsd', e.target.value)} /></label>
      <label className="text-sm">{t('Monthly business expenses (USD)')}<input required type="number" min="0" step="0.01" className="border w-full p-2 rounded mt-1" value={form.monthlyExpenseUsd} onChange={e => set('monthlyExpenseUsd', e.target.value)} /></label>
      <label className="text-sm">{t('Monthly household expenses (USD)')}<input type="number" min="0" step="0.01" className="border w-full p-2 rounded mt-1" value={form.householdExpenseUsd} onChange={e => set('householdExpenseUsd', e.target.value)} /></label>
      <label className="text-sm">{t('Existing monthly debt payments (USD)')}<input type="number" min="0" step="0.01" className="border w-full p-2 rounded mt-1" value={form.existingDebtPaymentUsd} onChange={e => set('existingDebtPaymentUsd', e.target.value)} /></label>
      {error && <p role="alert" className="sm:col-span-2 text-sm text-red-600">{t(error)}</p>}
      <label className="sm:col-span-2 consent-label"><input type="checkbox" required checked={form.consentGiven} onChange={e => set('consentGiven', e.target.checked)} />{t('I consent to MMS storing this profile and financial information.')}</label>
      <div className="sm:col-span-2"><button disabled={loading} className="bg-teal text-white px-4 py-2 rounded disabled:opacity-60">{loading ? t('Saving profile…') : t('Save customer profile')}</button></div>
    </form>;
}
function CustomerSettings({ profile, money, onSave, onPhotoUpload }) {
  const t = useT();
  const photoInputRef = useRef(null);
  const toForm = value => ({
    fullNameEn: value.fullNameEn || '',
    fullNameKm: value.fullNameKm || '',
    phone: value.phone || '',
    nationalIdLast4: value.nationalIdLast4 || '',
    district: value.district || '',
    province: value.province || 'Phnom Penh',
    businessName: value.businessName || '',
    businessType: value.businessType || '',
    monthlyIncomeUsd: value.monthlyIncomeUsd ?? '',
    monthlyExpenseUsd: value.monthlyExpenseUsd ?? '',
    householdExpenseUsd: value.householdExpenseUsd ?? '0',
    existingDebtPaymentUsd: value.existingDebtPaymentUsd ?? '0'
  });
  const [editing, setEditing] = useState(false), [form, setForm] = useState(() => toForm(profile)), [error, setError] = useState(''), [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState(null), [photoPreview, setPhotoPreview] = useState(profile.profileImage || null), [photoError, setPhotoError] = useState(''), [photoSaving, setPhotoSaving] = useState(false);
  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(profile.profileImage || null);
      return undefined;
    }
    const previewUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [photoFile, profile.profileImage]);
  useEffect(() => {
    setForm(toForm(profile));
  }, [profile.fullNameEn, profile.fullNameKm, profile.phone, profile.nationalIdLast4, profile.district, profile.province, profile.businessName, profile.businessType, profile.monthlyIncomeUsd, profile.monthlyExpenseUsd, profile.householdExpenseUsd, profile.existingDebtPaymentUsd]);
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const submit = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await onSave(form); setEditing(false); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  const submitPhoto = async e => {
    e.preventDefault();
    setPhotoError('');
    if (!photoFile) { setPhotoError('Select a profile photo to upload.'); return; }
    setPhotoSaving(true);
    try {
      await onPhotoUpload(photoFile);
      setPhotoFile(null);
      if (photoInputRef.current) photoInputRef.current.value = '';
    } catch (e) { setPhotoError(e.message); }
    finally { setPhotoSaving(false); }
  };
  const initials = profile.fullNameEn.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  return <section className="space-y-4">
    <div className="rounded-xl border bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-teal/10 text-lg font-semibold text-teal">
            {photoPreview ? <img src={photoPreview} alt={profile.fullNameEn} className="h-full w-full object-cover" /> : <span aria-hidden="true">{initials}</span>}
          </div>
          <div><h2 className="text-xl font-semibold text-navy">{profile.fullNameEn}</h2><p className="text-sm text-slate-500">{profile.code} · {t('Customer profile')}</p></div>
        </div>
        <button type="button" className="rounded bg-teal px-4 py-2 text-sm text-white" onClick={() => { setError(''); setEditing(value => !value); }}>{t(editing ? 'Cancel editing' : 'Edit profile')}</button>
      </div>
      <form onSubmit={submitPhoto} className="mt-4 flex flex-wrap items-end gap-3">
        <label className="min-w-[220px] flex-1 text-sm">{t('Profile photo')}<input ref={photoInputRef} required type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block w-full rounded border p-2" onChange={e => {
          const file = e.target.files?.[0] || null;
          setPhotoError('');
          if (file && file.size > 2 * 1024 * 1024) {
            setPhotoFile(null);
            e.target.value = '';
            setPhotoError('Uploaded file must be 2 MB or smaller.');
            return;
          }
          setPhotoFile(file);
        }} /><span className="mt-1 block text-xs text-slate-500">{t('Upload a PNG, JPEG, or WebP image (2 MB maximum).')}</span></label>
        <button disabled={photoSaving || !photoFile} className="rounded bg-teal px-4 py-2 text-sm text-white disabled:opacity-60">{photoSaving ? t('Uploading…') : t('Upload photo')}</button>
        {photoError && <p role="alert" className="w-full text-sm text-red-600">{t(photoError)}</p>}
      </form>
      {!editing && <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div><h3 className="mb-2 font-semibold text-navy">{t('Personal and contact')}</h3><dl className="grid grid-cols-2 gap-3 text-sm">
          {[['Khmer name', profile.fullNameKm || '—'], ['Phone', profile.phone], ['Account email', profile.email || '—'], ['ID (last four)', `•••• ${profile.nationalIdLast4}`], ['Province', profile.province], ['District', profile.district || '—']].map(([label, value]) => <div key={label}><dt className="text-xs text-slate-500">{t(label)}</dt><dd className="mt-1 font-medium text-navy">{value}</dd></div>)}
        </dl></div>
        <div><h3 className="mb-2 font-semibold text-navy">{t('Business and finances')}</h3><dl className="grid grid-cols-2 gap-3 text-sm">
          {[['Business', profile.businessName], ['Business type', profile.businessType], ['Monthly income', money(profile.monthlyIncomeUsd)], ['Business expenses', money(profile.monthlyExpenseUsd)], ['Household expenses', money(profile.householdExpenseUsd)], ['Existing debt payments', money(profile.existingDebtPaymentUsd)]].map(([label, value]) => <div key={label}><dt className="text-xs text-slate-500">{t(label)}</dt><dd className="mt-1 font-medium text-navy">{value}</dd></div>)}
        </dl></div>
      </div>}
      {editing && <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2">
        {error && <p role="alert" className="sm:col-span-2 rounded bg-red-50 p-2 text-sm text-red-700">{t(error)}</p>}
        <label className="text-sm">{t('Full name')}<input required minLength="2" maxLength="100" className="mt-1 w-full rounded border p-2" value={form.fullNameEn} onChange={e => set('fullNameEn', e.target.value)} /></label>
        <label className="text-sm">{t('Khmer name')}<input maxLength="100" className="mt-1 w-full rounded border p-2" value={form.fullNameKm} onChange={e => set('fullNameKm', e.target.value)} /></label>
        <label className="text-sm">{t('Phone')}<input required pattern="(\+855|0)[0-9]{8,9}" className="mt-1 w-full rounded border p-2" value={form.phone} onChange={e => set('phone', e.target.value)} /></label>
        <label className="text-sm">{t('National ID last 4 digits')}<input required inputMode="numeric" pattern="[0-9]{4}" maxLength="4" className="mt-1 w-full rounded border p-2" value={form.nationalIdLast4} onChange={e => set('nationalIdLast4', e.target.value)} /></label>
        <label className="text-sm">{t('Province')}<input required minLength="2" maxLength="100" className="mt-1 w-full rounded border p-2" value={form.province} onChange={e => set('province', e.target.value)} /></label>
        <label className="text-sm">{t('District')}<input maxLength="100" className="mt-1 w-full rounded border p-2" value={form.district} onChange={e => set('district', e.target.value)} /></label>
        <label className="text-sm">{t('Business name')}<input required minLength="2" maxLength="150" className="mt-1 w-full rounded border p-2" value={form.businessName} onChange={e => set('businessName', e.target.value)} /></label>
        <label className="text-sm">{t('Business type')}<input required minLength="2" maxLength="100" className="mt-1 w-full rounded border p-2" value={form.businessType} onChange={e => set('businessType', e.target.value)} /></label>
        <label className="text-sm">{t('Monthly income (USD)')}<input required type="number" min="0.01" step="0.01" className="mt-1 w-full rounded border p-2" value={form.monthlyIncomeUsd} onChange={e => set('monthlyIncomeUsd', e.target.value)} /></label>
        <label className="text-sm">{t('Monthly business expenses (USD)')}<input required type="number" min="0" step="0.01" className="mt-1 w-full rounded border p-2" value={form.monthlyExpenseUsd} onChange={e => set('monthlyExpenseUsd', e.target.value)} /></label>
        <label className="text-sm">{t('Monthly household expenses (USD)')}<input required type="number" min="0" step="0.01" className="mt-1 w-full rounded border p-2" value={form.householdExpenseUsd} onChange={e => set('householdExpenseUsd', e.target.value)} /></label>
        <label className="text-sm">{t('Existing monthly debt payments (USD)')}<input required type="number" min="0" step="0.01" className="mt-1 w-full rounded border p-2" value={form.existingDebtPaymentUsd} onChange={e => set('existingDebtPaymentUsd', e.target.value)} /></label>
        <label className="text-sm sm:col-span-2">{t('Login email')}<input disabled className="mt-1 w-full cursor-not-allowed rounded border bg-slate-100 p-2 text-slate-500" value={profile.email || ''} /></label>
        <p className="sm:col-span-2 text-xs text-slate-500">{t('Login email and password are managed separately. Updated income and expenses are used for future loan affordability checks; existing applications are not changed.')}</p>
        <div className="sm:col-span-2"><button disabled={loading} className="rounded bg-teal px-4 py-2 text-sm text-white disabled:opacity-60">{loading ? t('Saving…') : t('Save profile')}</button></div>
      </form>}
    </div>
  </section>;
}
function CustomerLoanList({ loans, money, onRepay }) {
    const t = useT();
    const formatDate = useDate();
    if (!loans.length) return <div className="bg-white border rounded-xl p-8 text-center"><div className="font-semibold text-navy">{t('No loan activity yet')}</div><p className="text-sm text-slate-500 mt-1">{t('When you apply, your request and its progress will appear here.')}</p></div>;
    return <div className="space-y-3">{loans.map(loan => <article key={loan.id} className="bg-white rounded-xl shadow-sm border p-4 md:p-5">
      <div className="flex flex-wrap justify-between gap-2"><div><div className="font-semibold text-navy">{loan.loanNumber} · {loan.purpose}</div><div className="mt-1 text-xs text-slate-500">{t('Requested')} {formatDate(loan.createdAt, false)} · {loan.termMonths} {t('months')} · {loan.annualRate}% {t('annual')}</div></div>
        <span className={`h-fit rounded-full px-3 py-1 text-xs font-medium ${loan.status === 'ACTIVE' ? 'bg-teal/10 text-teal' : loan.status === 'REJECTED' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>{t(loan.status)}</span></div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4 text-sm">
        <div><div className="text-xs text-slate-500">{t('Requested amount')}</div><strong>{money(loan.amount)}</strong></div>
        <div><div className="text-xs text-slate-500">{t('Installment amount')}</div><strong>{money(loan.installmentEstimate)}</strong></div>
        <div><div className="text-xs text-slate-500">{t('Monthly repayment')}</div><strong>{money(loan.monthlyRepayment ?? loan.installmentEstimate)}</strong></div>
        <div><div className="text-xs text-slate-500">{t('Repaid')}</div><strong>{money(loan.totalPaid)}</strong></div>
        <div><div className="text-xs text-slate-500">{t('Balance')}</div><strong>{['ACTIVE', 'OVERDUE', 'NON_PERFORMING', 'CLOSED', 'WRITTEN_OFF'].includes(loan.status) ? money(loan.outstandingBalance) : t(loan.status === 'REJECTED' ? 'No balance due' : 'Not yet disbursed')}</strong></div>
      </div>
      {loan.nextPaymentDue && <p className="mt-3 text-xs text-slate-500">{t('Next installment')}: {money(loan.nextPaymentAmount || loan.installmentEstimate)} · {t('Due date')}: {formatDate(loan.nextPaymentDue, false)}</p>}
      {onRepay && ['ACTIVE', 'OVERDUE', 'NON_PERFORMING'].includes(loan.status) && Number(loan.outstandingBalance) > 0 && <button type="button" className="mt-4 rounded bg-teal px-4 py-2 text-sm text-white" onClick={() => onRepay(loan.id)}>{t('Repay this loan')}</button>}
    </article>)}</div>;
}
function CustomerLoanForm({ api, money, onSubmit }) {
    const t = useT();
    const [form, setForm] = useState({ purpose: '', amount: '1000', termMonths: '12', frequency: 'MONTHLY' }), [error, setError] = useState(''), [loading, setLoading] = useState(false);
    const [terms, setTerms] = useState(null), [termsLoading, setTermsLoading] = useState(true), [preview, setPreview] = useState(null), [previewLoading, setPreviewLoading] = useState(false);
    useEffect(() => {
      let active = true;
      api('/customer/loan-terms')
        .then(value => {
          if (!active) return;
          setTerms(value);
        })
        .catch(err => { if (active) setError(err.message); })
        .finally(() => { if (active) setTermsLoading(false); });
      return () => { active = false; };
    }, [api]);
    const set = (key, value) => {
      setForm(current => ({ ...current, [key]: value }));
      setPreview(null);
      setError('');
    };
    const previewRepayment = async () => {
      setError('');
      setPreviewLoading(true);
      try {
        setPreview(await api('/customer/loans/preview', {
          method: 'POST',
          body: { amount: form.amount, termMonths: form.termMonths, frequency: form.frequency }
        }));
      } catch (err) { setError(err.message); setPreview(null); }
      finally { setPreviewLoading(false); }
    };
    const submit = async e => {
      e.preventDefault(); setError(''); setLoading(true);
      try { await onSubmit(form); } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    };
    return <form onSubmit={submit} className="bg-white rounded-xl shadow-sm border p-4 mb-4 grid sm:grid-cols-2 gap-3">
      <h2 className="sm:col-span-2 text-lg font-semibold text-navy">{t('Loan request')}</h2>
      {error && <p role="alert" className="sm:col-span-2 text-sm text-red-600">{t(error)}</p>}
      <label className="text-sm">{t('Purpose')}<input required minLength="3" maxLength="200" className="border w-full p-2 rounded mt-1" value={form.purpose} onChange={e => set('purpose', e.target.value)} placeholder={t('Working capital')} /></label>
      <label className="text-sm">{t('Amount (USD)')}<input required type="number" min={terms?.minimumAmount ?? 500} max={terms?.maximumAmount ?? 5000} step="0.01" className="border w-full p-2 rounded mt-1" value={form.amount} onChange={e => set('amount', e.target.value)} /></label>
      <label className="text-sm">{t('Term')}<select className="border w-full p-2 rounded mt-1" value={form.termMonths} onChange={e => set('termMonths', e.target.value)}>{[3, 6, 9, 12, 18, 24, 36].map(months => <option key={months} value={months}>{months} {t('months')}</option>)}</select></label>
      <label className="text-sm">{t('Repayment frequency')}<select className="border w-full p-2 rounded mt-1" value={form.frequency} onChange={e => set('frequency', e.target.value)}><option value="MONTHLY">{t('Monthly')}</option><option value="BIWEEKLY">{t('Every two weeks')}</option><option value="WEEKLY">{t('Weekly')}</option></select></label>
      <label className="text-sm">{t('Annual rate (%)')}<input type="number" className="border w-full p-2 rounded mt-1 bg-slate-50 text-slate-600" value={terms?.defaultAnnualRate ?? ''} readOnly aria-readonly="true" /></label>
      <p className="sm:col-span-2 text-xs text-slate-500">{t('The manager-configured annual rate applies to your loan request.')}</p>
      <p className="sm:col-span-2 text-xs text-slate-500">{t('Requests are checked against your monthly income and expenses, then reviewed by the MFI team.')}</p>
      {preview && <div className="sm:col-span-2 grid grid-cols-2 md:grid-cols-3 gap-3 rounded bg-slate-50 border p-3 text-sm">
        <div><span className="block text-xs text-slate-500">{t('Installment amount')}</span><strong>{money(preview.installmentAmount)}</strong></div>
        <div><span className="block text-xs text-slate-500">{t('Monthly repayment estimate')}</span><strong>{money(preview.monthlyRepayment)}</strong></div>
        <div><span className="block text-xs text-slate-500">{t('Total repayable')}</span><strong>{money(preview.totalRepayment)}</strong></div>
        <div><span className="block text-xs text-slate-500">{t('Total interest')}</span><strong>{money(preview.totalInterest)}</strong></div>
        <div><span className="block text-xs text-slate-500">{t('Affordability')}</span><strong className={preview.affordabilityPass ? 'text-teal' : 'text-red-600'}>{t(preview.affordabilityPass ? 'Pass' : 'Estimated payment exceeds affordability limit.')}</strong></div>
      </div>}
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        <button type="button" disabled={termsLoading || previewLoading || !terms} onClick={previewRepayment} className="border border-teal text-teal px-4 py-2 rounded disabled:opacity-60">{previewLoading ? t('Calculating…') : t('Preview repayment')}</button>
        <button disabled={loading || termsLoading || !terms || preview?.affordabilityPass === false} className="bg-teal text-white px-4 py-2 rounded disabled:opacity-60">{loading ? t('Submitting…') : t('Submit request')}</button>
      </div>
    </form>;
}
function CustomerMessages({ api }) {
  const t = useT();
  const formatDate = useDate();
  const [messages, setMessages] = useState(null), [form, setForm] = useState({ type: 'CONTACT', subject: '', body: '' }), [error, setError] = useState(''), [notice, setNotice] = useState(''), [loading, setLoading] = useState(false);
  const load = useCallback(async () => {
    try { setMessages(await api('/customer/messages')); setError(''); }
    catch (e) { setError(e.message); }
  }, [api]);
  useEffect(() => { load(); }, [load]);
  const submit = async e => {
    e.preventDefault(); setError(''); setNotice(''); setLoading(true);
    try {
      await api('/customer/messages', { method: 'POST', body: form });
      setForm({ type: 'CONTACT', subject: '', body: '' });
      setNotice('Your message was sent to the manager inbox.');
      await load();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  return <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-5">
    <form onSubmit={submit} className="h-fit rounded-xl border bg-white p-4 md:p-5">
      <h2 className="text-lg font-semibold text-navy">{t('Send a message')}</h2>
      <p className="my-2 text-xs text-slate-500">{t('Your contact request or feedback is saved in MMS for the manager to review and reply to. It is not sent as an external email.')}</p>
      {error && <p role="alert" className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{t(error)}</p>}
      {notice && <p role="status" className="mb-3 rounded bg-teal/5 p-2 text-sm text-teal">{t(notice)}</p>}
      <label className="mt-3 block text-sm">{t('Message type')}<select className="mt-1 w-full rounded border p-2" value={form.type} onChange={e => setForm(current => ({ ...current, type: e.target.value }))}><option value="CONTACT">{t('Contact request')}</option><option value="FEEDBACK">{t('Feedback')}</option></select></label>
      <label className="mt-3 block text-sm">{t('Subject')}<input required minLength="3" maxLength="150" className="mt-1 w-full rounded border p-2" value={form.subject} onChange={e => setForm(current => ({ ...current, subject: e.target.value }))} /></label>
      <label className="mt-3 block text-sm">{t('Message')}<textarea required minLength="10" maxLength="5000" rows="5" className="mt-1 w-full rounded border p-2" value={form.body} onChange={e => setForm(current => ({ ...current, body: e.target.value }))} /></label>
      <button disabled={loading} className="mt-3 rounded bg-teal px-4 py-2 text-sm text-white disabled:opacity-60">{loading ? t('Sending…') : t('Send to manager')}</button>
    </form>
    <section>
      <h2 className="mb-3 text-lg font-semibold text-navy">{t('Your messages')}</h2>
      {!messages && !error && <p className="text-sm text-slate-500">{t('Loading messages…')}</p>}
      {messages?.length === 0 && <div className="rounded-xl border bg-white p-5 text-sm text-slate-500">{t('You have not sent a message yet.')}</div>}
      <div className="space-y-3">{messages?.map(message => <article key={message.id} className="rounded-xl border bg-white p-4">
        <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold text-navy">{message.subject}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{t(message.type === 'FEEDBACK' ? 'Feedback' : 'Contact request')} · {t(message.status === 'RESPONDED' ? 'Replied' : 'Open')}</span></div>
        <p className="mt-1 text-xs text-slate-500">{t('Sent')} {formatDate(message.createdAt)}</p>
        <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{message.body}</p>
        {message.managerReply && <div className="mt-3 rounded-lg bg-teal/5 p-3"><p className="text-xs font-semibold text-teal">{t('Manager reply')} · {message.repliedAt ? formatDate(message.repliedAt) : ''}</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{message.managerReply}</p></div>}
      </article>)}</div>
    </section>
  </div>;
}
function Login({ onLogin }) {
  const t = useT();
  const [mode, setMode] = useState('login'), [e, setE] = useState('manager@demo.mms'), [p, setP] = useState(''), [fullName, setFullName] = useState(''), [signupRole, setSignupRole] = useState('CUSTOMER'), [profile, setProfile] = useState({ fullNameKm: '', phone: '', nationalIdLast4: '', district: '', businessName: '', businessType: '', monthlyIncomeUsd: '', monthlyExpenseUsd: '', householdExpenseUsd: '0', existingDebtPaymentUsd: '0', consentGiven: false }), [err, setErr] = useState(''), [notice, setNotice] = useState(''), [loading, setLoading] = useState(false);
  const go = async ev => {
    ev.preventDefault();
    setErr('');
    setNotice('');
    if (mode === 'login' && !p) { setErr('Enter your password. For demo accounts, use Demo@12345.'); return; }
    setLoading(true);
    try {
      const login = mode === 'login';
      const r = await fetch(login ? '/api/auth/login' : '/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(login ? { email: e, password: p } : { fullName, email: e, password: p, role: signupRole, ...(signupRole === 'CUSTOMER' ? profile : {}) })
      });
      let j;
      try { j = await r.json(); } catch {
        if (r.status === 429) throw new Error('Too many sign-up attempts. Please wait 15 minutes before trying again.');
        throw new Error('The server returned an invalid response. Check that the backend is running.');
      }
      if (!r.ok) throw new Error(r.status >= 500 ? 'The server could not complete this request. Check that the backend can connect to its database.' : j.error || 'Sign in failed');
      if (j.pendingApproval) { setNotice('Your account request was submitted. A super-admin must approve it before you can sign in.'); setP(''); return; }
      onLogin(j);
    } catch (error) {
      setErr(error instanceof TypeError ? 'Cannot reach the API. Start the backend server, then try again.' : error.message);
    } finally {
      setLoading(false);
    }
  };
  const switchMode = next => { if (next === 'signup' && e === 'manager@demo.mms') setE(''); setMode(next); setErr(''); setNotice(''); };
  return <main className="auth-page">
    <div className="auth-layout">
      <section className="auth-visual">
        <div className="auth-brand"><span className="auth-brand-mark">M</span><span>MMS <small>{t('Microfinance management')}</small></span></div>
        <div className="auth-visual-copy"><span className="auth-eyebrow">{t('Growing together')}</span><h1>{t('Small businesses.')}<br />{t('Bigger possibilities.')}</h1><p>{t('Thoughtful financial tools to support local businesses and the communities around them.')}</p></div>
        <img className="auth-illustration" src={authIllustration} alt={t('Illustration of a local shop owner growing a business')} />
        <p className="auth-visual-note">{t('Supporting local business across Phnom Penh')}</p>
      </section>
      <section className="auth-panel">
        <div className="auth-mobile-brand"><span className="auth-brand-mark">M</span><strong>MMS</strong></div>
        <div className="auth-form-wrap">
          <div className="flex justify-end"><LanguageToggle /></div>
          <span className="auth-eyebrow auth-eyebrow-light">{t(mode === 'login' ? 'WELCOME BACK' : 'GET STARTED')}</span>
          <h2>{t(mode === 'login' ? 'Sign in to your account' : 'Create your account')}</h2>
          <p className="auth-subtitle">{t(mode === 'login' ? 'Enter your details to continue to your workspace.' : signupRole === 'CUSTOMER' ? 'Create your customer profile to request and track loans.' : 'Staff accounts require super-admin approval before access is granted.')}</p>
          <div className="auth-tabs" role="tablist" aria-label={t('Account access')}>
            <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>{t('Log in')}</button>
            <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>{t('Sign up')}</button>
          </div>
          <form onSubmit={go} className="auth-form">
            {mode === 'signup' && <label>{t('Full name')}<input autoComplete="name" required minLength="2" maxLength="100" value={fullName} onChange={x => setFullName(x.target.value)} placeholder={t('Your full name')} /></label>}
            {mode === 'signup' && <label>{t('Account type')}<select className="border w-full p-2 rounded mt-1" value={signupRole} onChange={event => setSignupRole(event.target.value)}><option value="CUSTOMER">{t('Customer')}</option><option value="MANAGER">{t('Manager')}</option><option value="ACCOUNTANT">{t('Accountant')}</option></select></label>}
            {mode === 'signup' && signupRole === 'CUSTOMER' && <div className="grid sm:grid-cols-2 gap-3">
              <h3 className="sm:col-span-2 text-sm font-semibold text-navy">{t('Customer profile')}</h3>
              <label>{t('Phone')}<input autoComplete="tel" required value={profile.phone} onChange={x => setProfile(v => ({ ...v, phone: x.target.value }))} placeholder="012345678" /></label>
              <label>{t('National ID last 4 digits')}<input required inputMode="numeric" pattern="[0-9]{4}" maxLength="4" value={profile.nationalIdLast4} onChange={x => setProfile(v => ({ ...v, nationalIdLast4: x.target.value }))} placeholder="1234" /></label>
              <label>{t('Business name')}<input required minLength="2" value={profile.businessName} onChange={x => setProfile(v => ({ ...v, businessName: x.target.value }))} /></label>
              <label>{t('Business type')}<input required minLength="2" value={profile.businessType} onChange={x => setProfile(v => ({ ...v, businessType: x.target.value }))} placeholder={t('Shop, market stall, cafe…')} /></label>
              <label>{t('District')}<input value={profile.district} onChange={x => setProfile(v => ({ ...v, district: x.target.value }))} /></label>
              <label>{t('Khmer name')}<input value={profile.fullNameKm} onChange={x => setProfile(v => ({ ...v, fullNameKm: x.target.value }))} /></label>
              <label>{t('Monthly income (USD)')}<input type="number" min="0.01" step="0.01" required value={profile.monthlyIncomeUsd} onChange={x => setProfile(v => ({ ...v, monthlyIncomeUsd: x.target.value }))} /></label>
              <label>{t('Monthly business expenses (USD)')}<input type="number" min="0" step="0.01" required value={profile.monthlyExpenseUsd} onChange={x => setProfile(v => ({ ...v, monthlyExpenseUsd: x.target.value }))} /></label>
              <label>{t('Monthly household expenses (USD)')}<input type="number" min="0" step="0.01" value={profile.householdExpenseUsd} onChange={x => setProfile(v => ({ ...v, householdExpenseUsd: x.target.value }))} /></label>
              <label>{t('Existing monthly debt payments (USD)')}<input type="number" min="0" step="0.01" value={profile.existingDebtPaymentUsd} onChange={x => setProfile(v => ({ ...v, existingDebtPaymentUsd: x.target.value }))} /></label>
              <label className="sm:col-span-2 consent-label"><input type="checkbox" required checked={profile.consentGiven} onChange={x => setProfile(v => ({ ...v, consentGiven: x.target.checked }))} />{t('I consent to MMS storing this profile and financial information.')}</label>
            </div>}
            <label>{t('Email address')}<input type="email" autoComplete="email" required maxLength="254" value={e} onChange={x => setE(x.target.value)} placeholder="you@company.com" /></label>
            <label>{t('Password')}<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'signup' ? 12 : undefined} maxLength="128" value={p} onChange={x => setP(x.target.value)} placeholder={t(mode === 'login' ? 'Enter your password' : 'At least 12 characters')} /></label>
            {mode === 'login' && <div className="auth-demo-note">{t('Demo account: manager@demo.mms · Demo@12345')}</div>}
            {mode === 'signup' && signupRole === 'CUSTOMER' && <div className="auth-access-note"><span aria-hidden="true">ⓘ</span> {t('Your customer account is ready immediately. You can apply for loans and track only your own account.')}</div>}
            {mode === 'signup' && signupRole !== 'CUSTOMER' && <div className="auth-access-note"><span aria-hidden="true">ⓘ</span> {t('Staff accounts require super-admin approval before access is granted.')}</div>}
            {notice && <p role="status" className="rounded border border-teal/20 bg-teal/5 p-3 text-sm text-navy">{t(notice)}</p>}
            {err && <p role="alert" className="auth-error">{t(err)}</p>}
            <button disabled={loading} className="auth-submit">{loading ? t(mode === 'login' ? 'Signing in…' : 'Creating account…') : t(mode === 'login' ? 'Sign in' : 'Create account')}</button>
          </form>
          <p className="auth-footer">{t('Secure access · MMS Phnom Penh')}</p>
        </div>
      </section>
    </div>
  </main>;
}
const useLoad = (api, path) => { const [d, setD] = useState(null); const load = useCallback(() => api(path).then(setD).catch(() => {}), [api, path]); useEffect(() => { load(); }, [load]); return [d, load]; };
const COMPANY_EXPENSES = [
  { category: 'OFFICE_RENT', label: 'Office rent' },
  { category: 'ELECTRICITY_INTERNET', label: 'Electricity & internet' },
  { category: 'TRANSPORTATION', label: 'Transportation' },
  { category: 'IT_SOFTWARE', label: 'IT & software' },
  { category: 'OTHER', label: 'Other expenses' },
  { category: 'EMPLOYEE_SALARIES', label: 'Employee salaries' }
];
const currentMonth = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};
function CompanySpending({ api, money, role }) {
  const t = useT();
  const [month, setMonth] = useState(currentMonth), [rows, setRows] = useState(null), [request, setRequest] = useState(null), [values, setValues] = useState({}), [error, setError] = useState(''), [notice, setNotice] = useState(''), [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    setRows(null);
    setRequest(null);
    setError('');
    try {
      const path = `/company-expenses?month=${encodeURIComponent(month)}`;
      const [expenses, requests] = await Promise.all([
        api(path),
        role === 'ACCOUNTANT' ? api(`/company-expenses/requests?month=${encodeURIComponent(month)}`) : Promise.resolve([])
      ]);
      const latestRequest = requests[0] || null;
      const editRows = latestRequest && ['PENDING', 'REJECTED'].includes(latestRequest.status) ? latestRequest.items : expenses;
      setRows(expenses);
      setRequest(latestRequest);
      setValues(Object.fromEntries(editRows.map(expense => [expense.category, expense.amount])));
    } catch (e) { setError(e.message); }
  }, [api, month, role]);
  useEffect(() => { load(); }, [load]);
  const save = async event => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (COMPANY_EXPENSES.some(expense => values[expense.category] === undefined || values[expense.category] === '')) {
      setError('Enter all six monthly expense amounts before saving.');
      return;
    }
    setSaving(true);
    try {
      await api('/company-expenses/requests', {
        method: 'POST',
        body: { month, expenses: COMPANY_EXPENSES.map(expense => ({ category: expense.category, amount: values[expense.category] })) }
      });
      setNotice('Submitted for manager approval.');
      await load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };
  return <section className="mt-6">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-lg font-semibold text-navy">{t('Monthly company spending')}</h2>
      <label className="text-sm">{t('Monthly spending by month')}<input type="month" className="ml-2 rounded border bg-white p-2" value={month} onChange={event => { setNotice(''); setMonth(event.target.value); }} /></label>
    </div>
    {error && <p role="alert" className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{t(error)}</p>}
    {notice && <p role="status" className="mb-3 rounded border border-teal/20 bg-teal/5 p-3 text-sm text-navy">{t(notice)}</p>}
    {role === 'ACCOUNTANT' && request?.status === 'PENDING' && <p className="mb-3 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{t('Waiting for manager review')}</p>}
    {role === 'ACCOUNTANT' && request?.status === 'REJECTED' && <p className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{t('Last expense request was rejected. Edit the amounts and submit again.')}</p>}
    {!rows && !error && <p className="text-sm text-slate-500">{t('Loading…')}</p>}
    {rows && <form onSubmit={save}>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{COMPANY_EXPENSES.map(expense => {
        const row = rows.find(item => item.category === expense.category);
        return <div key={expense.category} className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">{t(expense.label)}</div>
          {role === 'ACCOUNTANT'
            ? <label className="mt-1 flex items-center gap-2"><span className="text-sm text-slate-500">$</span><input required disabled={request?.status === 'PENDING'} aria-label={t(expense.label)} type="number" min="0" step="0.01" className="w-full rounded border p-2 text-lg font-semibold text-navy disabled:bg-slate-100" value={values[expense.category] ?? ''} onChange={event => setValues(current => ({ ...current, [expense.category]: event.target.value }))} /></label>
            : <div className="mt-1 text-lg font-semibold text-navy">{row ? money(row.amount) : t('Not set')}</div>}
        </div>;
      })}</div>
      {role === 'ACCOUNTANT' && request?.status !== 'PENDING' && <button disabled={saving} className="mt-4 rounded bg-teal px-4 py-2 text-sm text-white disabled:opacity-60">{saving ? t('Submitting…') : t('Submit for manager approval')}</button>}
    </form>}
  </section>;
}
function ManagerExpenseRequests({ api, money }) {
  const t = useT();
  const formatDate = useDate();
  const [requests, setRequests] = useState(null), [accountantRequests, setAccountantRequests] = useState(null), [error, setError] = useState(''), [notice, setNotice] = useState(''), [busyId, setBusyId] = useState('');
  const load = useCallback(async () => {
    try {
      const [expenses, accountants] = await Promise.all([api('/company-expenses/requests'), api('/manager/accountant-requests')]);
      setRequests(expenses);
      setAccountantRequests(accountants);
      setError('');
    }
    catch (e) { setError(e.message); }
  }, [api]);
  useEffect(() => { load(); }, [load]);
  const review = async (id, decision) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await api(`/company-expenses/requests/${id}/review`, { method: 'POST', body: { decision } });
      setNotice(decision === 'APPROVED' ? 'Expense request approved.' : 'Expense request rejected.');
      await load();
    } catch (e) { setError(e.message); }
    finally { setBusyId(''); }
  };
  const reviewAccountant = async (id, decision) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await api(`/manager/accountant-requests/${id}/review`, { method: 'POST', body: { decision } });
      setNotice(decision === 'APPROVED' ? 'Accountant account request approved.' : 'Accountant account request rejected.');
      await load();
    } catch (e) { setError(e.message); }
    finally { setBusyId(''); }
  };
  return <section>
    <h1 className="mb-1 text-2xl font-semibold text-navy">{t('Requests')}</h1>
    {error && <p role="alert" className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{t(error)}</p>}
    {notice && <p role="status" className="mb-3 rounded border border-teal/20 bg-teal/5 p-3 text-sm text-navy">{t(notice)}</p>}
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-semibold text-navy">{t('Accountant account requests')}</h2>
      {!accountantRequests && !error && <p className="text-sm text-slate-500">{t('Loading…')}</p>}
      {accountantRequests?.length === 0 && <div className="rounded-xl border bg-white p-5 text-sm text-slate-500">{t('No pending accountant account requests.')}</div>}
      {!!accountantRequests?.length && <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-sm"><thead className="bg-navy text-left text-white"><tr>{['Name', 'Email', 'Requested', 'Actions'].map(label => <th key={label} className="whitespace-nowrap p-2">{t(label)}</th>)}</tr></thead>
          <tbody>{accountantRequests.map(request => <tr key={request.id} className="border-t">
            <td className="p-2">{request.fullName}</td><td className="p-2">{request.email}</td><td className="whitespace-nowrap p-2">{formatDate(request.createdAt)}</td>
            <td className="space-x-2 whitespace-nowrap p-2">
              <button disabled={busyId === request.id} className="rounded bg-teal px-3 py-1 text-white disabled:opacity-60" onClick={() => reviewAccountant(request.id, 'APPROVED')}>{t('Approve')}</button>
              <button disabled={busyId === request.id} className="rounded border border-red-200 px-3 py-1 text-red-700 disabled:opacity-60" onClick={() => reviewAccountant(request.id, 'REJECTED')}>{t('Reject')}</button>
            </td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
    <section>
      <h2 className="mb-1 text-lg font-semibold text-navy">{t('Expense requests')}</h2>
      <p className="mb-3 text-sm text-slate-500">{t('Review the submitted company spending amounts before approving.')}</p>
      {!requests && !error && <p className="text-sm text-slate-500">{t('Loading…')}</p>}
      {requests?.length === 0 && <div className="rounded-xl border bg-white p-5 text-sm text-slate-500">{t('No pending expense requests.')}</div>}
      <div className="space-y-4">{requests?.map(request => {
      const total = request.items.reduce((sum, item) => sum + Math.round(Number(item.amount) * 100), 0) / 100;
      return <article key={request.id} className="rounded-xl border bg-white p-4 shadow-sm md:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="font-semibold text-navy">{t('Monthly expense request')} · {request.month}</h2><p className="mt-1 text-xs text-slate-500">{t('Submitted by')} {request.submittedBy.fullName} · {request.submittedBy.email} · {formatDate(request.createdAt)}</p></div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">{t(request.status)}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{request.items.map(item => {
          const expense = COMPANY_EXPENSES.find(category => category.category === item.category);
          return <div key={item.category} className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">{t(expense?.label || item.category)}</div><div className="mt-1 font-semibold text-navy">{money(item.amount)}</div></div>;
        })}</div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-navy">{t('Total monthly spending')}: {money(total)}</p>
          <div className="flex gap-2">
            <button disabled={busyId === request.id} className="rounded bg-teal px-3 py-2 text-sm text-white disabled:opacity-60" onClick={() => review(request.id, 'APPROVED')}>{t('Approve')}</button>
            <button disabled={busyId === request.id} className="rounded border border-red-200 px-3 py-2 text-sm text-red-700 disabled:opacity-60" onClick={() => review(request.id, 'REJECTED')}>{t('Reject')}</button>
          </div>
        </div>
      </article>;
      })}</div>
    </section>
  </section>;
}
function Dash({ api, money }) {
  const t = useT();
  const [d] = useLoad(api, '/dashboard'); if (!d) return t('Loading…');
  const cards = [['Customers', d.customers], ['Active loans', d.activeLoans], ['Outstanding principal', money(d.outstandingPrincipal)], ['Repayments received', money(d.repaymentsReceived)], ['Interest income', money(d.interestIncome)], ['Overdue loans', d.overdueLoans], ['PAR > 30 days', d.par30], ['Non-performing (>90d)', d.nonPerforming]];
  return <><div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(([k, v]) => <div key={k} className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-teal"><div className="text-xs text-slate-500">{t(k)}</div><div className="text-xl font-semibold text-navy">{v}</div></div>)}</div>
    {d.overdueLoans > 0 && <p className="mt-4 bg-red-50 text-red-700 p-3 rounded text-sm">{t('Warning:')} {d.overdueLoans} {t('loan(s) overdue.')}</p>}</>;
}
function RiskDashboard({ api, money }) {
  const t = useT();
  const [data, setData] = useState(null), [error, setError] = useState('');
  const load = useCallback(async () => {
    try { setData(await api('/risk-dashboard')); setError(''); }
    catch (e) { setError(e.message); }
  }, [api]);
  useEffect(() => { load(); }, [load]);
  if (error) return <p role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{t(error)}</p>;
  if (!data) return <p className="text-sm text-slate-500">{t('Loading…')}</p>;
  const cards = [
    ['Active loans', data.summary.activeLoans],
    ['Overdue loans', data.summary.overdueLoans],
    ['PAR 30 amount', money(data.summary.par30Amount)],
    ['PAR 30 ratio', `${data.summary.par30Ratio}%`],
    ['Non-performing loans', data.summary.nonPerforming]
  ];
  return <section>
    <h1 className="mb-1 text-2xl font-semibold text-navy">{t('Risk dashboard')}</h1>
    <p className="mb-4 text-sm text-slate-500">{t('Risk overview')}</p>
    <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">{cards.map(([label, value]) => <div key={label} className="rounded-xl border-l-4 border-teal bg-white p-4 shadow-sm">
      <div className="text-xs text-slate-500">{t(label)}</div><div className="text-xl font-semibold text-navy">{value}</div>
    </div>)}</div>
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <table className="w-full text-sm"><thead className="bg-navy text-left text-white"><tr>{['Loan number', 'Customer', 'Status', 'Outstanding principal', 'Days past due', 'Risk band'].map(label => <th key={label} className="whitespace-nowrap p-2">{t(label)}</th>)}</tr></thead>
        <tbody>{data.loans.map(loan => <tr key={loan.loanNumber} className="border-t">
          <td className="p-2">{loan.loanNumber}</td><td className="p-2">{loan.customerName}<div className="text-xs text-slate-500">{loan.customerCode}</div></td>
          <td className="p-2">{t(loan.status)}</td><td className="p-2">{money(loan.outstandingPrincipal)}</td><td className="p-2">{loan.daysPastDue}</td>
          <td className={`p-2 font-semibold ${loan.riskBand === 'CRITICAL' ? 'text-red-700' : loan.riskBand === 'HIGH' ? 'text-orange-700' : loan.riskBand === 'WATCH' ? 'text-amber-700' : 'text-teal'}`}>{t(loan.riskBand)}</td>
        </tr>)}</tbody>
      </table>
      {data.loans.length === 0 && <p className="p-4 text-sm text-slate-500">{t('No active loans are available for risk analysis.')}</p>}
    </div>
  </section>;
}
function AccessRequests({ api }) {
  const t = useT();
  const formatDate = useDate();
  const [requests, setRequests] = useState(null), [approvalLimits, setApprovalLimits] = useState({}), [error, setError] = useState(''), [notice, setNotice] = useState(''), [busyId, setBusyId] = useState('');
  const load = useCallback(async () => {
    try { setRequests(await api('/admin/access-requests')); setError(''); }
    catch (e) { setError(e.message); }
  }, [api]);
  useEffect(() => { load(); }, [load]);
  const decide = async (request, decision) => {
    setError('');
    setNotice('');
    if (decision === 'APPROVED' && request.role === 'MANAGER' && !approvalLimits[request.id]) {
      setError('Enter an approval limit for this manager.');
      return;
    }
    setBusyId(request.id);
    try {
      await api(`/admin/access-requests/${request.id}`, {
        method: 'PUT',
        body: { decision, ...(request.role === 'MANAGER' && decision === 'APPROVED' ? { approvalLimitUsd: approvalLimits[request.id] } : {}) }
      });
      setNotice(decision === 'APPROVED' ? 'Staff account approved.' : 'Staff account rejected.');
      await load();
    } catch (e) { setError(e.message); }
    finally { setBusyId(''); }
  };
  return <section>
    <h1 className="mb-4 text-2xl font-semibold text-navy">{t('Pending access requests')}</h1>
    {error && <p role="alert" className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{t(error)}</p>}
    {notice && <p role="status" className="mb-3 rounded border border-teal/20 bg-teal/5 p-3 text-sm text-navy">{t(notice)}</p>}
    {!requests && !error && <p className="text-sm text-slate-500">{t('Loading…')}</p>}
    {requests?.length === 0 && <div className="rounded-xl border bg-white p-5 text-sm text-slate-500">{t('No pending staff access requests.')}</div>}
    {!!requests?.length && <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <table className="w-full text-sm"><thead className="bg-navy text-left text-white"><tr>{['Name', 'Email', 'Account type', 'Approval limit (USD)', 'Requested', 'Actions'].map(label => <th key={label} className="whitespace-nowrap p-2">{t(label)}</th>)}</tr></thead>
        <tbody>{requests.map(request => <tr key={request.id} className="border-t">
          <td className="p-2">{request.fullName}</td><td className="p-2">{request.email}</td><td className="p-2">{t(request.role)}</td>
          <td className="p-2">{request.role === 'MANAGER' ? <input aria-label={`${t('Approval limit (USD)')} — ${request.fullName}`} type="number" min="0.01" step="0.01" className="w-32 rounded border p-2" value={approvalLimits[request.id] || ''} onChange={event => setApprovalLimits(current => ({ ...current, [request.id]: event.target.value }))} /> : '—'}</td>
          <td className="whitespace-nowrap p-2">{formatDate(request.createdAt)}</td>
          <td className="space-x-2 whitespace-nowrap p-2">
            <button disabled={busyId === request.id} className="rounded bg-teal px-3 py-1 text-white disabled:opacity-60" onClick={() => decide(request, 'APPROVED')}>{t('Approve')}</button>
            <button disabled={busyId === request.id} className="rounded border border-red-200 px-3 py-1 text-red-700 disabled:opacity-60" onClick={() => decide(request, 'REJECTED')}>{t('Reject')}</button>
          </td>
        </tr>)}</tbody>
      </table>
    </div>}
  </section>;
}
function Customers({ api }) {
  const t = useT();
  const formatDate = useDate();
  const [q, setQ] = useState(''), [rows] = useLoad(api, '/customers?q=' + encodeURIComponent(q));
  return <><input className="border p-2 rounded mb-3 w-full md:w-72" placeholder={t('Search name, phone, code')} value={q} onChange={e => setQ(e.target.value)} />
    <div className="bg-white rounded-xl shadow-sm overflow-x-auto"><table className="w-full text-sm"><thead className="bg-navy text-white"><tr>{['Code', 'Name', 'Registered', 'Phone', 'Email', 'Business', 'District', 'CBC'].map(h => <th key={h} className="p-2 text-left whitespace-nowrap">{t(h)}</th>)}</tr></thead>
      <tbody>{rows?.map(c => <tr key={c.id} className="border-t"><td className="p-2">{c.code}</td><td className="p-2">{c.fullNameEn} <span className="text-slate-400">{c.fullNameKm}</span></td><td className="p-2 whitespace-nowrap">{formatDate(c.user?.createdAt || c.createdAt)}</td><td className="p-2">{c.phone}</td><td className="p-2">{c.user?.email || '—'}</td><td className="p-2">{c.businessName}</td><td className="p-2">{c.district}</td><td className="p-2">{t(c.cbcStatus)}</td></tr>)}</tbody></table></div></>;
}
function ManagerInbox({ api }) {
  const t = useT();
  const formatDate = useDate();
  const [messages, setMessages] = useState(null), [drafts, setDrafts] = useState({}), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const load = useCallback(async () => {
    try { setMessages(await api('/manager/messages')); setError(''); }
    catch (e) { setError(e.message); }
  }, [api]);
  useEffect(() => { load(); }, [load]);
  const reply = async id => {
    setError(''); setNotice('');
    try {
      await api(`/manager/messages/${id}/reply`, { method: 'POST', body: { reply: drafts[id] || '' } });
      setDrafts(current => ({ ...current, [id]: '' }));
      setNotice('Your reply was saved.');
      await load();
    } catch (e) { setError(e.message); }
  };
  return <section>
    <h1 className="text-2xl font-semibold text-navy mb-1">{t('Customer messages')}</h1>
    <p className="text-sm text-slate-500 mb-4">{t('Review customer contact requests and feedback, then reply here in the dashboard.')}</p>
    {error && <p role="alert" className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{t(error)}</p>}
    {notice && <p role="status" className="mb-3 rounded border border-teal/20 bg-teal/5 p-3 text-sm text-navy">{t(notice)}</p>}
    {!messages && !error && <p className="text-sm text-slate-500">{t('Loading messages…')}</p>}
    {messages?.length === 0 && <div className="rounded-xl border bg-white p-6 text-sm text-slate-500">{t('No customer messages yet.')}</div>}
    <div className="space-y-3">{messages?.map(message => <article key={message.id} className="rounded-xl border bg-white p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><h2 className="font-semibold text-navy">{message.subject}</h2><p className="mt-1 text-xs text-slate-500">{message.customer.fullNameEn} · {message.customer.code} · {formatDate(message.createdAt)}</p></div>
        <div className="flex gap-2 text-xs"><span className="rounded-full bg-slate-100 px-2 py-1">{t(message.type === 'FEEDBACK' ? 'Feedback' : 'Contact request')}</span><span className={`rounded-full px-2 py-1 ${message.status === 'RESPONDED' ? 'bg-teal/10 text-teal' : 'bg-amber-50 text-amber-800'}`}>{t(message.status === 'RESPONDED' ? 'Responded' : 'Open')}</span></div>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{message.body}</p>
      {message.managerReply && <div className="mt-3 rounded-lg bg-slate-50 p-3"><p className="text-xs font-semibold text-navy">{t('Previous manager reply')} · {message.repliedAt ? formatDate(message.repliedAt) : ''}</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{message.managerReply}</p></div>}
      <label className="mt-4 block text-sm font-medium text-navy">{t('Reply to customer')}<textarea className="mt-1 w-full rounded border p-2 font-normal" rows="3" maxLength="5000" value={drafts[message.id] || ''} onChange={e => setDrafts(current => ({ ...current, [message.id]: e.target.value }))} placeholder={t("Write a reply visible in the customer's portal")} /></label>
      <button className="mt-2 rounded bg-teal px-4 py-2 text-sm text-white" onClick={() => reply(message.id)}>{t('Save reply')}</button>
    </article>)}</div>
  </section>;
}
function Income({ api, money, role }) {
  const t = useT();
  const [rows, load] = useLoad(api, '/customers'), [showForm, setShowForm] = useState(false), [q, setQ] = useState(''), [msg, setMsg] = useState('');
  const filtered = (rows || []).filter(c => `${c.fullNameEn} ${c.code} ${c.businessName}`.toLowerCase().includes(q.toLowerCase()));
  const totalIncome = (rows || []).reduce((sum, c) => sum + Number(c.monthlyIncomeUsd || 0), 0);
  const totalExpense = (rows || []).reduce((sum, c) => sum + Number(c.monthlyExpenseUsd || 0) + Number(c.householdExpenseUsd || 0) + Number(c.existingDebtPaymentUsd || 0), 0);
  const totalDisposable = (rows || []).reduce((sum, c) => sum + Number(c.monthlyIncomeUsd || 0) - Number(c.monthlyExpenseUsd || 0) - Number(c.householdExpenseUsd || 0) - Number(c.existingDebtPaymentUsd || 0), 0);
  const save = body => api('/customers', { method: 'POST', body }).then(() => { setMsg('Income record added'); setShowForm(false); load(); }).catch(e => setMsg(e.message));
  return <>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
      <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-teal"><div className="text-xs text-slate-500">{t('Monthly customer income')}</div><div className="text-xl font-semibold text-navy">{money(totalIncome)}</div></div>
      <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-amber-400"><div className="text-xs text-slate-500">{t('Monthly obligations')}</div><div className="text-xl font-semibold text-navy">{money(totalExpense)}</div></div>
      <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-sky-500"><div className="text-xs text-slate-500">{t('Total disposable income')}</div><div className="text-xl font-semibold text-navy">{money(totalDisposable)}</div></div>
    </div>
    {msg && <p className="mb-3 text-sm bg-white border p-2 rounded">{t(msg)}</p>}
    <div className="flex flex-col sm:flex-row gap-2 mb-3">
      <input className="border p-2 rounded flex-1 sm:max-w-72" placeholder={t('Search customer or business')} value={q} onChange={e => setQ(e.target.value)} />
      {['LOAN_OFFICER', 'MANAGER', 'SUPER_ADMIN'].includes(role) && <button className="bg-teal text-white px-4 py-2 rounded" onClick={() => setShowForm(!showForm)}>{t(showForm ? 'Cancel' : 'Add income record')}</button>}
    </div>
    {showForm && <IncomeForm onSave={save} />}
    <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-navy text-white"><tr>{['Customer', 'Business', 'Income', 'Business expense', 'Household', 'Debt payment', 'Disposable'].map(h => <th key={h} className="p-2 text-left whitespace-nowrap">{t(h)}</th>)}</tr></thead>
        <tbody>{filtered.map(c => {
          const disposable = Number(c.monthlyIncomeUsd) - Number(c.monthlyExpenseUsd) - Number(c.householdExpenseUsd || 0) - Number(c.existingDebtPaymentUsd || 0);
          return <tr key={c.id} className="border-t">
            <td className="p-2"><strong>{c.fullNameEn}</strong><div className="text-xs text-slate-500">{c.code}</div></td>
            <td className="p-2">{c.businessName}</td><td className="p-2 font-semibold text-teal">{money(c.monthlyIncomeUsd)}</td>
            <td className="p-2">{money(c.monthlyExpenseUsd)}</td><td className="p-2">{money(c.householdExpenseUsd || 0)}</td>
            <td className="p-2">{money(c.existingDebtPaymentUsd || 0)}</td>
            <td className={`p-2 font-semibold ${disposable < 0 ? 'text-red-600' : 'text-navy'}`}>{money(disposable)}</td>
          </tr>;
        })}</tbody>
      </table>
      {filtered.length === 0 && <p className="p-4 text-sm text-slate-500">{t('No income records found.')}</p>}
    </div>
  </>;
}
function IncomeForm({ onSave }) {
  const t = useT();
  const empty = { fullNameEn: '', fullNameKm: '', phone: '', nationalIdLast4: '', district: '', businessName: '', businessType: '', monthlyIncomeUsd: '', monthlyExpenseUsd: '', householdExpenseUsd: '', existingDebtPaymentUsd: '', consentGiven: false };
  const [form, setForm] = useState(empty), [error, setError] = useState('');
  const set = (key, value) => setForm(v => ({ ...v, [key]: value }));
  const submit = e => {
    e.preventDefault();
    if (!form.fullNameEn || !form.phone || !form.nationalIdLast4 || !form.businessName || !form.businessType || form.monthlyIncomeUsd === '' || form.monthlyExpenseUsd === '') return setError('Complete the customer and income fields');
    if (!form.consentGiven) return setError('Customer consent is required');
    onSave({ ...form, householdExpenseUsd: form.householdExpenseUsd || 0, existingDebtPaymentUsd: form.existingDebtPaymentUsd || 0 });
  };
  return <form onSubmit={submit} className="bg-white rounded-xl shadow-sm border p-4 mb-4 grid md:grid-cols-3 gap-3">
    <h2 className="md:col-span-3 text-lg font-semibold text-navy">{t('Add customer income record')}</h2>
    {error && <p className="md:col-span-3 text-sm text-red-600">{t(error)}</p>}
    <label className="text-sm">{t('Full name')}<input className="border w-full p-2 rounded mt-1" value={form.fullNameEn} onChange={e => set('fullNameEn', e.target.value)} /></label>
    <label className="text-sm">{t('Khmer name')}<input className="border w-full p-2 rounded mt-1" value={form.fullNameKm} onChange={e => set('fullNameKm', e.target.value)} /></label>
    <label className="text-sm">{t('Phone')}<input className="border w-full p-2 rounded mt-1" placeholder="012345678" value={form.phone} onChange={e => set('phone', e.target.value)} /></label>
    <label className="text-sm">{t('National ID last 4 digits')}<input className="border w-full p-2 rounded mt-1" maxLength="4" value={form.nationalIdLast4} onChange={e => set('nationalIdLast4', e.target.value)} /></label>
    <label className="text-sm">{t('District')}<input className="border w-full p-2 rounded mt-1" value={form.district} onChange={e => set('district', e.target.value)} /></label>
    <label className="text-sm">{t('Business name')}<input className="border w-full p-2 rounded mt-1" value={form.businessName} onChange={e => set('businessName', e.target.value)} /></label>
    <label className="text-sm">{t('Business type')}<input className="border w-full p-2 rounded mt-1" value={form.businessType} onChange={e => set('businessType', e.target.value)} /></label>
    <label className="text-sm">{t('Monthly income (USD)')}<input className="border w-full p-2 rounded mt-1" type="number" min="0" step="0.01" value={form.monthlyIncomeUsd} onChange={e => set('monthlyIncomeUsd', e.target.value)} /></label>
    <label className="text-sm">{t('Business expense (USD)')}<input className="border w-full p-2 rounded mt-1" type="number" min="0" step="0.01" value={form.monthlyExpenseUsd} onChange={e => set('monthlyExpenseUsd', e.target.value)} /></label>
    <label className="text-sm">{t('Household expense (USD)')}<input className="border w-full p-2 rounded mt-1" type="number" min="0" step="0.01" value={form.householdExpenseUsd} onChange={e => set('householdExpenseUsd', e.target.value)} /></label>
    <label className="text-sm">{t('Existing debt payment (USD)')}<input className="border w-full p-2 rounded mt-1" type="number" min="0" step="0.01" value={form.existingDebtPaymentUsd} onChange={e => set('existingDebtPaymentUsd', e.target.value)} /></label>
    <label className="md:col-span-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.consentGiven} onChange={e => set('consentGiven', e.target.checked)} /> {t('Customer has given consent to record this income information')}</label>
    <div className="md:col-span-3"><button className="bg-teal text-white px-4 py-2 rounded">{t('Save income record')}</button></div>
  </form>;
}
function Loans({ api, money, role }) {
  const t = useT();
  const formatDate = useDate();
  const sumMoney = values => values.reduce((sum, value) => sum + Math.round(Number(value) * 100), 0) / 100;
  const [rows, load] = useLoad(api, '/loans'), [customers] = useLoad(api, '/customers'), [showForm, setShowForm] = useState(false), [msg, setMsg] = useState(''), [expandedId, setExpandedId] = useState(null), [paymentLoan, setPaymentLoan] = useState(null);
  const act = (id, path, body) => api(`/loans/${id}/${path}`, { method: 'POST', body }).then(() => {
    setMsg(path === 'decision' ? (body.approve ? 'Loan approved.' : 'Loan marked REJECTED.') : 'Done');
    load();
  }).catch(e => setMsg(e.message));
  const save = body => api('/loans', { method: 'POST', body }).then(() => { setMsg('Loan application submitted'); setShowForm(false); load(); }).catch(e => setMsg(e.message));
  return <>{msg && <p className="mb-3 text-sm bg-white border p-2 rounded">{t(msg)}</p>}
    {['LOAN_OFFICER', 'MANAGER', 'SUPER_ADMIN'].includes(role) && <button className="mb-3 bg-teal text-white px-4 py-2 rounded" onClick={() => setShowForm(!showForm)}>{t(showForm ? 'Cancel' : 'New loan application')}</button>}
    {showForm && <LoanApplicationForm api={api} customers={customers || []} onSave={save} />}
    <div className="bg-white rounded-xl shadow-sm overflow-x-auto"><table className="w-full text-sm"><thead className="bg-navy text-white"><tr>{['Loan', 'Customer', 'Amount', 'Annual rate', 'Disbursed', 'Next due', 'Last repayment', 'Interest paid', 'Status', 'Actions'].map(h => <th key={h} className="p-2 text-left whitespace-nowrap">{t(h)}</th>)}</tr></thead>
    <tbody>{rows?.map(l => {
      const nextInstallment = l.installments.find(installment => installment.status !== 'PAID');
      const lastPayment = l.payments[0];
      const totalPrincipal = l.installments.length ? sumMoney(l.installments.map(installment => installment.principalDue)) : Number(l.amount);
      const totalInterest = sumMoney(l.installments.map(installment => installment.interestDue));
      const totalRepayable = (Math.round(totalPrincipal * 100) + Math.round(totalInterest * 100)) / 100;
      const principalPaid = sumMoney(l.installments.map(installment => installment.principalPaid));
      const interestPaid = sumMoney(l.payments.map(payment => payment.interestPart));
      return <Fragment key={l.id}>
        <tr className="border-t">
          <td className="p-2 whitespace-nowrap">{l.loanNumber}</td><td className="p-2">{l.customer.fullNameEn}</td><td className="p-2">{money(l.amount)}</td><td className="p-2">{l.annualRate}%</td>
          <td className="p-2 whitespace-nowrap">{l.disbursedAt ? formatDate(l.disbursedAt) : '—'}</td>
          <td className="p-2 whitespace-nowrap">{nextInstallment ? formatDate(nextInstallment.dueDate, false) : '—'}</td>
          <td className="p-2 whitespace-nowrap">{lastPayment ? formatDate(lastPayment.paidAt) : '—'}</td><td className="p-2">{money(interestPaid)}</td><td className={`p-2 font-medium ${l.status === 'REJECTED' ? 'text-red-600' : l.status === 'APPROVED' || l.status === 'ACTIVE' ? 'text-teal' : ''}`}>{t(l.status)}</td>
          <td className="p-2 space-x-2 whitespace-nowrap">
            <button className="text-navy underline" onClick={() => setExpandedId(expandedId === l.id ? null : l.id)}>{t(expandedId === l.id ? 'Hide history' : 'History')}</button>
            {l.status === 'SUBMITTED' && ['MANAGER', 'SUPER_ADMIN'].includes(role) && <><button className="text-teal" onClick={() => act(l.id, 'decision', { approve: true })}>{t('Approve')}</button><button className="text-red-600" onClick={() => act(l.id, 'decision', { approve: false })}>{t('Reject')}</button></>}
            {l.status === 'APPROVED' && <button className="text-teal" onClick={() => act(l.id, 'disburse')}>{t('Disburse')}</button>}
            {l.status === 'ACTIVE' && <button className="text-teal" onClick={() => setPaymentLoan(l)}>{t('Record payment')}</button>}
          </td>
        </tr>
        {expandedId === l.id && <tr className="border-t bg-slate-50"><td colSpan="10" className="p-3 md:p-4">
          <div className="mb-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded border bg-white p-3"><span className="block text-xs text-slate-500">{t('Disbursed')}</span><strong>{l.disbursedAt ? formatDate(l.disbursedAt) : t('Not disbursed')}</strong></div>
            <div className="rounded border bg-white p-3"><span className="block text-xs text-slate-500">{t('Principal (without interest)')}</span><strong>{money(totalPrincipal)}</strong></div>
            <div className="rounded border bg-white p-3"><span className="block text-xs text-slate-500">{t('Scheduled interest')}</span><strong>{l.installments.length ? money(totalInterest) : t('Not disbursed')}</strong></div>
            <div className="rounded border bg-white p-3"><span className="block text-xs text-slate-500">{t('Total repayable')}</span><strong>{l.installments.length ? money(totalRepayable) : t('Not disbursed')}</strong></div>
            <div className="rounded border bg-white p-3"><span className="block text-xs text-slate-500">{t('Principal repaid')}</span><strong>{money(principalPaid)}</strong></div>
            <div className="rounded border bg-white p-3"><span className="block text-xs text-slate-500">{t('Interest repaid')}</span><strong>{money(interestPaid)}</strong></div>
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="overflow-x-auto"><h3 className="mb-2 font-semibold text-navy">{t('Repayment schedule')}</h3><table className="w-full text-xs"><thead><tr className="text-left text-slate-500"><th className="p-2">#</th><th className="p-2">{t('Due date')}</th><th className="p-2">{t('Principal due')}</th><th className="p-2">{t('Interest due')}</th><th className="p-2">{t('Total installment')}</th><th className="p-2">{t('Principal paid')}</th><th className="p-2">{t('Interest paid')}</th><th className="p-2">{t('Status')}</th></tr></thead><tbody>{l.installments.map(installment => <tr key={installment.number} className="border-t"><td className="p-2">{installment.number}</td><td className="p-2 whitespace-nowrap">{formatDate(installment.dueDate, false)}</td><td className="p-2">{money(installment.principalDue)}</td><td className="p-2">{money(installment.interestDue)}</td><td className="p-2 font-semibold">{money(sumMoney([installment.principalDue, installment.interestDue]))}</td><td className="p-2">{money(installment.principalPaid)}</td><td className="p-2">{money(installment.interestPaid)}</td><td className="p-2">{t(installment.status)}</td></tr>)}</tbody></table>{!l.installments.length && <p className="text-xs text-slate-500">{t('No repayment schedule yet.')}</p>}</div>
            <div className="overflow-x-auto"><h3 className="mb-2 font-semibold text-navy">{t('Payments received')}</h3><table className="w-full text-xs"><thead><tr className="text-left text-slate-500"><th className="p-2">{t('Date')}</th><th className="p-2">{t('Receipt')}</th><th className="p-2">{t('Reference')}</th><th className="p-2">{t('Principal part')}</th><th className="p-2">{t('Interest')}</th><th className="p-2">{t('Total paid')}</th><th className="p-2">{t('Method')}</th><th className="p-2">{t('Actions')}</th></tr></thead><tbody>{l.payments.map(payment => <tr key={payment.receiptNo} className="border-t"><td className="p-2 whitespace-nowrap">{formatDate(payment.paidAt)}</td><td className="p-2">{payment.receiptNo}</td><td className="p-2">{payment.transactionReference || '—'}</td><td className="p-2">{money(payment.principalPart)}</td><td className="p-2">{money(payment.interestPart)}</td><td className="p-2 font-semibold">{money(payment.amount)}</td><td className="p-2">{t(payment.method)}</td><td className="p-2">{payment.receiptMimeType && <button type="button" className="text-teal underline" onClick={() => downloadReceiptAttachment(api, `/payments/${payment.id}/receipt`).catch(e => setMsg(e.message))}>{t('Download uploaded receipt')}</button>}</td></tr>)}</tbody></table>{!l.payments.length && <p className="text-xs text-slate-500">{t('No repayments recorded yet.')}</p>}</div>
          </div>
        </td></tr>}
      </Fragment>;
    })}</tbody></table></div>
    {paymentLoan && <RecordPaymentModal
      api={api}
      loan={paymentLoan}
      money={money}
      onCancel={() => setPaymentLoan(null)}
      onSaved={async () => { setPaymentLoan(null); setMsg('Payment recorded successfully.'); await load(); }}
    />}
  </>;
}
function RecordPaymentModal({ api, loan, money, onCancel, onSaved }) {
  const t = useT();
  const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const [form, setForm] = useState({ amount: '', method: 'CASH', transactionReference: '', paidAt: localToday() });
  const [error, setError] = useState(''), [saving, setSaving] = useState(false);
  const outstanding = loan.installments.reduce((total, installment) => total
    + Number(installment.principalDue) - Number(installment.principalPaid)
    + Number(installment.interestDue) - Number(installment.interestPaid), 0);
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const submit = async e => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api(`/loans/${loan.id}/payments`, {
        method: 'POST',
        body: {
          ...form,
          transactionReference: form.transactionReference.trim() || undefined,
          paidAt: new Date(`${form.paidAt}T00:00:00`).toISOString()
        }
      });
      await onSaved();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4" role="presentation">
    <section role="dialog" aria-modal="true" aria-labelledby="record-payment-title" className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl md:p-6">
      <h2 id="record-payment-title" className="text-xl font-semibold text-navy">{t('Record payment ·')} {loan.loanNumber}</h2>
      <p className="mt-1 text-sm text-slate-500">{t('Outstanding balance:')} <strong className="text-navy">{money(outstanding)}</strong>. {t('Payments are applied to interest first, then principal.')}</p>
      <form onSubmit={submit} className="mt-4 grid gap-3">
        <label className="text-sm">{t('Amount (USD)')}<input required type="number" min="0.01" max={outstanding} step="0.01" className="mt-1 w-full rounded border p-2" value={form.amount} onChange={e => set('amount', e.target.value)} /></label>
        <label className="text-sm">{t('Payment method')}<select className="mt-1 w-full rounded border p-2" value={form.method} onChange={e => set('method', e.target.value)}><option value="CASH">{t('Cash')}</option><option value="BANK_TRANSFER">{t('Bank transfer')}</option><option value="MOBILE_WALLET">{t('Mobile wallet')}</option></select></label>
        <label className="text-sm">{t('Transaction reference')}{form.method !== 'CASH' && <span className="text-red-600"> *</span>}<input required={form.method !== 'CASH'} maxLength="120" className="mt-1 w-full rounded border p-2" value={form.transactionReference} onChange={e => set('transactionReference', e.target.value)} placeholder={t(form.method === 'CASH' ? 'Optional for cash payments' : 'Required for transfer or wallet')} /></label>
        <label className="text-sm">{t('Payment date')}<input required type="date" className="mt-1 w-full rounded border p-2" value={form.paidAt} onChange={e => set('paidAt', e.target.value)} /></label>
        {error && <p role="alert" className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">{t(error)}</p>}
        <div className="mt-1 flex justify-end gap-2"><button type="button" className="rounded border px-4 py-2 text-sm" onClick={onCancel}>{t('Cancel')}</button><button disabled={saving} className="rounded bg-teal px-4 py-2 text-sm text-white disabled:opacity-60">{saving ? t('Recording…') : t('Save payment')}</button></div>
      </form>
    </section>
  </div>;
}
function LoanApplicationForm({ api, customers, onSave }) {
  const t = useT();
  const [form, setForm] = useState({ customerId: '', purpose: '', amount: '1000', termMonths: '12', annualRate: '15', frequency: 'MONTHLY', overrideReason: '' });
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const set = (key, value) => setForm(v => ({ ...v, [key]: value }));
  const previewLoan = async () => {
    setError('');
    try {
      if (!form.customerId) throw new Error('Select a customer');
      setPreview(await api('/loans/preview', { method: 'POST', body: form }));
    } catch (e) { setError(e.message); setPreview(null); }
  };
  const submit = e => {
    e.preventDefault();
    setError('');
    if (!form.customerId) return setError('Select a customer');
    if (!form.purpose.trim()) return setError('Enter a loan purpose');
    onSave({ ...form, overrideReason: form.overrideReason.trim() || undefined });
  };
  return <form onSubmit={submit} className="bg-white rounded-xl shadow-sm border p-4 mb-4 grid md:grid-cols-2 gap-3">
    <h2 className="md:col-span-2 text-lg font-semibold text-navy">{t('New loan application')}</h2>
    {error && <p className="md:col-span-2 text-sm text-red-600">{t(error)}</p>}
    <label className="text-sm">{t('Customer')}<select className="border w-full p-2 rounded mt-1" value={form.customerId} onChange={e => set('customerId', e.target.value)}><option value="">{t('Select customer')}</option>{customers.map(c => <option key={c.id} value={c.id}>{c.code} - {c.fullNameEn}</option>)}</select></label>
    <label className="text-sm">{t('Purpose')}<input className="border w-full p-2 rounded mt-1" value={form.purpose} onChange={e => set('purpose', e.target.value)} placeholder={t('Working capital')} /></label>
    <label className="text-sm">{t('Amount (USD)')}<input className="border w-full p-2 rounded mt-1" type="number" min="500" max="5000" step="0.01" value={form.amount} onChange={e => set('amount', e.target.value)} /></label>
    <label className="text-sm">{t('Term (months)')}<input className="border w-full p-2 rounded mt-1" type="number" min="3" max="36" value={form.termMonths} onChange={e => set('termMonths', e.target.value)} /></label>
    <label className="text-sm">{t('Annual rate (%)')}<input className="border w-full p-2 rounded mt-1" type="number" min="0" max="18" step="0.01" value={form.annualRate} onChange={e => set('annualRate', e.target.value)} /></label>
    <label className="text-sm">{t('Frequency')}<select className="border w-full p-2 rounded mt-1" value={form.frequency} onChange={e => set('frequency', e.target.value)}><option value="MONTHLY">{t('Monthly')}</option><option value="BIWEEKLY">{t('Biweekly')}</option><option value="WEEKLY">{t('Weekly')}</option></select></label>
    <label className="md:col-span-2 text-sm">{t('Affordability override reason (only if required)')}<textarea className="border w-full p-2 rounded mt-1" rows="2" value={form.overrideReason} onChange={e => set('overrideReason', e.target.value)} /></label>
    {preview && <div className="md:col-span-2 rounded bg-slate-50 border p-3 text-sm grid sm:grid-cols-4 gap-2">
      <div><span className="block text-slate-500">{t('First installment')}</span><strong>${preview.firstInstallment}</strong></div>
      <div><span className="block text-slate-500">{t('Monthly equivalent')}</span><strong>${preview.monthlyRepayment}</strong></div>
      <div><span className="block text-slate-500">{t('Disposable income')}</span><strong>${preview.disposableIncome}</strong></div>
      <div><span className="block text-slate-500">{t('Affordability')}</span><strong className={preview.affordabilityPass ? 'text-teal' : 'text-red-600'}>{t(preview.affordabilityPass ? 'Pass' : 'Failed — override reason required')}</strong></div>
    </div>}
    <div className="md:col-span-2 flex gap-2"><button type="button" onClick={previewLoan} className="border border-teal text-teal px-4 py-2 rounded">{t('Preview schedule')}</button><button className="bg-teal text-white px-4 py-2 rounded">{t('Submit application')}</button></div>
  </form>;
}

function CustomerPayments({ api, loans, money, initialLoanId, onPaymentComplete }) {
  const t = useT();
  const formatDate = useDate();
  const receiptInputRef = useRef(null);
  const [receiptUpload, setReceiptUpload] = useState(null);
  const [settings, setSettings] = useState(null), [loanId, setLoanId] = useState(initialLoanId || ''), [amount, setAmount] = useState('');
  const [error, setError] = useState(''), [notice, setNotice] = useState(''), [saving, setSaving] = useState(false), [receipt, setReceipt] = useState(null);
  const activeLoans = loans.filter(loan => ['ACTIVE', 'OVERDUE', 'NON_PERFORMING'].includes(loan.status));
  const loadSettings = useCallback(async () => {
    try { setSettings(await api('/customer/payment-settings')); setError(''); }
    catch (e) { setError(e.message); }
  }, [api]);
  useEffect(() => { loadSettings(); }, [loadSettings]);
  useEffect(() => {
    if (!loanId && activeLoans.length) setLoanId(activeLoans[0].id);
  }, [loanId, loans]);
  const selectedLoan = activeLoans.find(loan => loan.id === loanId);
  const payments = loans.flatMap(loan => loan.payments.map(payment => ({ ...payment, loanNumber: loan.loanNumber })))
    .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
  const submit = async e => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      const body = new FormData();
      body.append('amount', amount);
      body.append('receipt', receiptUpload);
      const payment = await api(`/customer/loans/${loanId}/payments`, { method: 'POST', body });
      setAmount('');
      setReceiptUpload(null);
      if (receiptInputRef.current) receiptInputRef.current.value = '';
      setReceipt({ ...payment, loanNumber: selectedLoan?.loanNumber || '' });
      setNotice(`Demo repayment ${money(payment.amount)} recorded. No money was transferred.`);
      await onPaymentComplete();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };
  return <section className="space-y-5">
    <div className="rounded-xl border bg-white p-5 md:p-6">
      <h2 className="text-lg font-semibold text-navy">{t('Manager payment QR')}</h2>
      <p className="mt-1 text-sm text-slate-500">{t("This demo displays the manager's payment details and QR code. No bank or payment service is connected.")}</p>
      {!settings && !error && <p className="mt-4 text-sm text-slate-500">{t('Loading payment details…')}</p>}
      {settings && <>
        <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
          <dl className="space-y-3 text-sm">
            {[['Provider', settings.provider], ['Account name', settings.accountName || 'Not configured'], ['Account number', settings.accountNumber || 'Not configured']].map(([label, value]) => <div key={label}><dt className="text-xs text-slate-500">{t(label)}</dt><dd className="mt-1 font-medium text-navy">{label === 'Account name' || label === 'Account number' ? value === 'Not configured' ? t(value) : value : value}</dd></div>)}
            {settings.instructions && <div><dt className="text-xs text-slate-500">{t('Instructions')}</dt><dd className="mt-1 whitespace-pre-wrap text-navy">{settings.instructions}</dd></div>}
          </dl>
          {settings.qrImage ? <img src={settings.qrImage} alt={t("Manager's payment QR code")} className="max-h-72 w-64 rounded-lg border bg-white object-contain p-2" /> : <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">{t('The manager has not uploaded a payment QR code yet.')}</p>}
        </div>
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{t('Demo only: confirming below immediately records a loan repayment. It does not transfer money or verify an external payment.')}</p>
      </>}
    </div>
    <div className="rounded-xl border bg-white p-5 md:p-6">
      <h2 className="text-lg font-semibold text-navy">{t('Record a demo repayment')}</h2>
      {activeLoans.length === 0 ? <p className="mt-3 text-sm text-slate-500">{t('You have no active loans to repay.')}</p> : <form onSubmit={submit} className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm">{t('Loan')}<select required className="mt-1 w-full rounded border p-2" value={loanId} onChange={e => setLoanId(e.target.value)}>{activeLoans.map(loan => <option key={loan.id} value={loan.id}>{loan.loanNumber} · {t('Balance')} {money(loan.outstandingBalance)}</option>)}</select></label>
        <label className="text-sm">{t('Amount (USD)')}<input required type="number" min="0.01" step="0.01" max={selectedLoan?.outstandingBalance} className="mt-1 w-full rounded border p-2" value={amount} onChange={e => setAmount(e.target.value)} /></label>
        <label className="text-sm md:col-span-2">{t('Upload payment receipt')}<input ref={receiptInputRef} required type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="mt-1 block w-full rounded border p-2" onChange={e => { setReceiptUpload(e.target.files?.[0] || null); setError(''); }} /><span className="mt-1 block text-xs text-slate-500">{t('Upload a PNG, JPEG, WebP image, or PDF, up to 2 MB.')}</span></label>
        <p className="text-xs text-amber-800 md:col-span-2">{t('Receipt upload required for every repayment. Submitting immediately records a demo repayment and updates your balance; the uploaded proof is not verified.')}</p>
        <div className="md:col-span-2"><button disabled={saving || !settings?.qrImage} className="rounded bg-teal px-4 py-2 text-sm text-white disabled:opacity-60">{saving ? t('Recording…') : t('Complete demo repayment')}</button></div>
      </form>}
    </div>
    {error && <p role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{t(error)}</p>}
    {notice && <p role="status" className="rounded border border-teal/20 bg-teal/5 p-3 text-sm text-navy">{notice.startsWith('Demo repayment ') ? <>{t('Demo repayment')} {notice.slice('Demo repayment '.length).replace(' recorded. No money was transferred.', '')} {t('recorded. No money was transferred.')}</> : t(notice)}</p>}
    {receipt && <article className="printable-receipt rounded-xl border bg-white p-5 md:p-6" aria-label={t('Demo repayment receipt')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-lg font-semibold text-navy">{t('Demo repayment receipt')}</h2><p className="mt-1 text-sm text-teal">{t('Recorded (demo)')}</p></div>
        <button type="button" className="receipt-print-control rounded border border-teal px-3 py-2 text-sm text-teal" onClick={() => window.print()}>{t('Print receipt')}</button>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="text-xs text-slate-500">{t('Receipt number')}</dt><dd className="mt-1 font-medium text-navy">{receipt.receiptNo}</dd></div>
        <div><dt className="text-xs text-slate-500">{t('Loan number')}</dt><dd className="mt-1 font-medium text-navy">{receipt.loanNumber}</dd></div>
        <div><dt className="text-xs text-slate-500">{t('Amount paid')}</dt><dd className="mt-1 font-medium text-navy">{money(receipt.amount)}</dd></div>
        <div><dt className="text-xs text-slate-500">{t('Payment date')}</dt><dd className="mt-1 font-medium text-navy">{formatDate(receipt.paidAt)}</dd></div>
      </dl>
      <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">{t('This receipt confirms a demo ledger entry only; no money was transferred or externally verified.')}</p>
    </article>}
    <div className="rounded-xl border bg-white p-5 md:p-6">
      <h2 className="text-lg font-semibold text-navy">{t('Repayment history')}</h2>
      {payments.length === 0 ? <p className="mt-3 text-sm text-slate-500">{t('No repayments have been recorded.')}</p> : <div className="mt-3 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left text-slate-500"><tr><th className="p-2">{t('Loan')}</th><th className="p-2">{t('Date')}</th><th className="p-2">{t('Amount')}</th><th className="p-2">{t('Type')}</th><th className="p-2">{t('Receipt')}</th><th className="p-2">{t('Actions')}</th></tr></thead><tbody>{payments.map(payment => <tr key={payment.receiptNo} className="border-t"><td className="p-2">{payment.loanNumber}</td><td className="p-2 whitespace-nowrap">{formatDate(payment.paidAt)}</td><td className="p-2">{money(payment.amount)}</td><td className="p-2">{t(payment.method === 'DEMO' ? 'Demo' : payment.method)}</td><td className="p-2">{payment.receiptNo}</td><td className="p-2 space-x-2 whitespace-nowrap"><button type="button" className="text-teal underline" onClick={() => setReceipt(payment)}>{t('View receipt')}</button>{payment.receiptMimeType && <button type="button" className="text-teal underline" onClick={() => downloadReceiptAttachment(api, `/customer/payments/${payment.id}/receipt`).catch(e => setError(e.message))}>{t('Download uploaded receipt')}</button>}</td></tr>)}</tbody></table></div>}
    </div>
  </section>;
}

function ManagerPaymentSettings({ api }) {
  const t = useT();
  const [settings, setSettings] = useState({ provider: 'ABA PayWay', accountName: '', accountNumber: '', instructions: '', qrImage: null });
  const [file, setFile] = useState(null), [preview, setPreview] = useState(null), [clearQr, setClearQr] = useState(false);
  const [error, setError] = useState(''), [notice, setNotice] = useState(''), [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try { setSettings(await api('/manager/payment-settings')); setError(''); }
    catch (e) { setError(e.message); }
  }, [api]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!file) { setPreview(settings.qrImage); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, settings.qrImage]);
  const set = (key, value) => setSettings(current => ({ ...current, [key]: value }));
  const submit = async e => {
    e.preventDefault();
    setError('');
    setNotice('');
    const body = new FormData();
    body.append('provider', settings.provider);
    body.append('accountName', settings.accountName);
    body.append('accountNumber', settings.accountNumber);
    body.append('instructions', settings.instructions);
    body.append('clearQr', String(clearQr));
    if (file) body.append('qr', file);
    setSaving(true);
    try {
      setSettings(await api('/manager/payment-settings', { method: 'PUT', body }));
      setFile(null);
      setClearQr(false);
      setNotice('Payment details saved.');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };
  return <section className="max-w-3xl">
    <h1 className="text-2xl font-semibold text-navy">{t('Payment settings')}</h1>
    <p className="mb-4 mt-1 text-sm text-slate-500">{t('Manage the payment details and QR code shown to customers. Customer confirmations are demo-only and do not process money.')}</p>
    {error && <p role="alert" className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{t(error)}</p>}
    {notice && <p role="status" className="mb-3 rounded border border-teal/20 bg-teal/5 p-3 text-sm text-navy">{t(notice)}</p>}
    <form onSubmit={submit} className="grid gap-3 rounded-xl border bg-white p-5 md:p-6">
      <label className="text-sm">{t('Payment provider')}<input required minLength="2" maxLength="80" className="mt-1 w-full rounded border p-2" value={settings.provider} onChange={e => set('provider', e.target.value)} /></label>
      <label className="text-sm">{t('Account name')}<input required minLength="2" maxLength="100" className="mt-1 w-full rounded border p-2" value={settings.accountName} onChange={e => set('accountName', e.target.value)} /></label>
      <label className="text-sm">{t('Account number')}<input required minLength="3" maxLength="100" className="mt-1 w-full rounded border p-2" value={settings.accountNumber} onChange={e => set('accountNumber', e.target.value)} /></label>
      <label className="text-sm">{t('Customer instructions')}<textarea maxLength="1000" rows="3" className="mt-1 w-full rounded border p-2" value={settings.instructions} onChange={e => set('instructions', e.target.value)} /></label>
      <label className="text-sm">{t('QR image (PNG, JPEG, or WebP; max 2 MB)')}<input type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block w-full rounded border p-2" onChange={e => { setFile(e.target.files?.[0] || null); setClearQr(false); }} /></label>
      {preview && !clearQr && <img src={preview} alt={t('Payment QR preview')} className="max-h-72 w-64 rounded-lg border bg-white object-contain p-2" />}
      {settings.qrImage && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={clearQr} onChange={e => { setClearQr(e.target.checked); if (e.target.checked) setFile(null); }} />{t('Remove the current QR code')}</label>}
      <div><button disabled={saving} className="rounded bg-teal px-4 py-2 text-sm text-white disabled:opacity-60">{saving ? t('Saving…') : t('Save payment details')}</button></div>
    </form>
  </section>;
}

