import { useState } from 'react'
import Button from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import {
  PaletteIcon,
  UserIcon,
  TrashIcon,
  ShieldIcon,
  FileTextIcon,
  AlertTriangleIcon,
  CheckCircleIcon
} from 'lucide-react'

// Background options
const backgroundOptions = [
  {
    id: 'climbing',
    name: 'Charcoal Mountains',
    description: 'Hand-drawn charcoal mountain silhouettes with organic strokes',
    preview: '🏔️✏️'
  },
  {
    id: 'mountains',
    name: 'Charcoal Mountains',
    description: 'Hand-drawn charcoal mountain silhouettes with organic strokes',
    preview: '🏔️✏️'
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean, distraction-free background',
    preview: '⚪'
  },
  {
    id: 'none',
    name: 'None',
    description: 'Plain background',
    preview: '⬜'
  }
]

export default function Settings() {
  const [selectedBackground, setSelectedBackground] = useState(() => {
    return localStorage.getItem('climbing-journal-background') || 'climbing'
  })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showOptOutConfirm, setShowOptOutConfirm] = useState(false)
  const [activeSection, setActiveSection] = useState<'appearance' | 'account' | 'data' | 'legal'>('appearance')

  const handleBackgroundChange = (backgroundId: string) => {
    setSelectedBackground(backgroundId)
    localStorage.setItem('climbing-journal-background', backgroundId)
    // In a real app, this would also save to user preferences via API
    console.log('Background changed to:', backgroundId)
  }

  const handleDeleteAllJournals = () => {
    // In a real app, this would make an API call to delete all journal entries
    console.log('Deleting all journal entries...')
    setShowDeleteConfirm(false)
    // Show success message or redirect
  }

  const handleOptOutSharing = () => {
    // In a real app, this would make an API call to opt out of data sharing
    console.log('Opting out of journal sharing...')
    setShowOptOutConfirm(false)
    // Show success message
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-6 border-b border-border/50">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your account, preferences, and data
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6">
          {/* Navigation Tabs */}
          <div className="flex gap-1 mb-8 border-b border-border/50">
            {[
              { id: 'appearance', label: 'Appearance', icon: PaletteIcon },
              { id: 'account', label: 'Account', icon: UserIcon },
              { id: 'data', label: 'Data Management', icon: TrashIcon },
              { id: 'legal', label: 'Legal', icon: ShieldIcon }
            ].map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                variant={activeSection === id ? 'default' : 'ghost'}
                onClick={() => setActiveSection(id as any)}
                className="flex items-center gap-2 px-4 py-2"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Button>
            ))}
          </div>

          {/* Appearance Settings */}
          {activeSection === 'appearance' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PaletteIcon className="h-5 w-5" />
                    Background
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Choose the background that appears on your journal landing page.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {backgroundOptions.map((option) => (
                      <div
                        key={option.id}
                        className={cn(
                          'p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md',
                          selectedBackground === option.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        )}
                        onClick={() => handleBackgroundChange(option.id)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{option.preview}</div>
                          <div>
                            <h3 className="font-medium">{option.name}</h3>
                            <p className="text-sm text-muted-foreground">{option.description}</p>
                          </div>
                          {selectedBackground === option.id && (
                            <CheckCircleIcon className="h-5 w-5 text-primary ml-auto" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Account Settings */}
          {activeSection === 'account' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserIcon className="h-5 w-5" />
                    Account Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Email Address</label>
                    <input
                      type="email"
                      className="w-full p-3 border border-border rounded-lg bg-background"
                      placeholder="your.email@example.com"
                      disabled
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Contact support to change your email address
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Display Name</label>
                    <input
                      type="text"
                      className="w-full p-3 border border-border rounded-lg bg-background"
                      placeholder="Your Name"
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button>Update Profile</Button>
                    <Button variant="outline">Change Password</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Email Notifications</h4>
                      <p className="text-sm text-muted-foreground">Receive updates about your account</p>
                    </div>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Progress Reminders</h4>
                      <p className="text-sm text-muted-foreground">Weekly climbing goal reminders</p>
                    </div>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Data Management */}
          {activeSection === 'data' && (
            <div className="space-y-6">
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <TrashIcon className="h-5 w-5" />
                    Delete Journal History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    This will permanently delete all your journal entries. This action cannot be undone.
                  </p>
                  {!showDeleteConfirm ? (
                    <Button
                      variant="destructive"
                      onClick={() => setShowDeleteConfirm(true)}
                    >
                      Delete All Journals
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                        <div className="flex items-start gap-3">
                          <AlertTriangleIcon className="h-5 w-5 text-destructive mt-0.5" />
                          <div>
                            <h4 className="font-medium text-destructive">Are you sure?</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              This will permanently delete all your journal entries and cannot be undone.
                              Your account and profile information will remain intact.
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button variant="destructive" onClick={handleDeleteAllJournals}>
                          Yes, Delete Everything
                        </Button>
                        <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-orange-500/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-600">
                    <ShieldIcon className="h-5 w-5" />
                    Opt Out of Data Sharing
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Remove all your journal information from our shared knowledge repository.
                    This prevents your anonymized data from being used to improve recommendations for other users.
                  </p>

                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg mb-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangleIcon className="h-5 w-5 text-orange-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-orange-600">Important Disclaimer</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Some of your journal information may have already been used in our knowledge repository
                          before you opted out. While we will remove all future access to your data, we cannot
                          guarantee complete removal of information that was previously processed.
                        </p>
                      </div>
                    </div>
                  </div>

                  {!showOptOutConfirm ? (
                    <Button
                      variant="outline"
                      className="border-orange-500 text-orange-600 hover:bg-orange-500/10"
                      onClick={() => setShowOptOutConfirm(true)}
                    >
                      Opt Out of Data Sharing
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                        <div className="flex items-start gap-3">
                          <AlertTriangleIcon className="h-5 w-5 text-orange-600 mt-0.5" />
                          <div>
                            <h4 className="font-medium text-orange-600">Final Confirmation</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              This will remove your journal data from our shared repository. You may notice
                              less personalized recommendations in the future.
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button
                          className="bg-orange-600 hover:bg-orange-700"
                          onClick={handleOptOutSharing}
                        >
                          Yes, Opt Out
                        </Button>
                        <Button variant="outline" onClick={() => setShowOptOutConfirm(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Export Your Data</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Download a copy of all your journal entries and account data.
                  </p>
                  <Button variant="outline">Download My Data</Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Legal Documents */}
          {activeSection === 'legal' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileTextIcon className="h-5 w-5" />
                    Privacy Policy
                  </CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm max-w-none">
                  <h3>Information You Provide Us</h3>
                  <p>
                    It&apos;s probably no surprise that we collect information that you provide to us directly.
                    Here are some examples:
                  </p>

                  <h4>Your Journal Entries</h4>
                  <p>
                    The most important thing we collect from you are your journal entries. Your journal entries
                    are private. This means that when you use Climbing Journal to create entries, none of the
                    entries in your journal are made publicly viewable on the Internet. Entries are not accessible
                    to other Climbing Journal users. We also offer end-to-end encryption on your journals.
                    If that option is enabled, it is impossible for our employees to access your journal data.
                  </p>

                  <h4>Account Information</h4>
                  <p>
                    If you register and open an &quot;Account&quot; with us in order to use services like data synchronization
                    and backups, you provide us basic account information including your email address and a password.
                  </p>

                  <h4>Transactional Information</h4>
                  <p>
                    When you purchase Services, we may collect information to complete and record the transaction.
                    For example, if you buy something from us we&apos;ll collect information, like your name and payment
                    information, to process those payments. We also keep a record of the purchases you&apos;ve made.
                  </p>

                  <h4>Communications with Us</h4>
                  <p>
                    You may also provide us with information when you provide us feedback or communicate with our
                    customer support about a support question. When you communicate with us via form, email, or
                    otherwise, we store a copy of our communications. You can choose not to provide us with certain
                    information, but this may limit the features of the Services you are able to use.
                  </p>

                  <h3>Information We Collect Automatically</h3>
                  <p>We also collect some information automatically:</p>

                  <h4>Log Information</h4>
                  <p>
                    Like most online service providers, we collect information that web browsers, mobile devices,
                    and servers typically make available, including the browser type, IP address, unique device
                    identifiers, language preference, referring site, the date and time of access, operating system,
                    and mobile network information. We collect log information when you use our Services — for
                    example, when you create journal entries or access your account.
                  </p>

                  <h4>Device and Usage Information</h4>
                  <p>
                    We collect your device type, your wireless carrier, your individual device ID, and how you use
                    our Services. In addition, in the event our application crashes on your device, we will receive
                    information about your device model, software version and device carrier, which allows us to
                    identify and fix bugs and otherwise improve the performance of our services.
                  </p>

                  <h4>Location Information</h4>
                  <p>
                    We may determine the approximate location of your device from your IP address. We collect and
                    use this information to understand where our users are located so we can identify what features
                    might be meaningful to them and to comply with applicable laws.
                  </p>

                  <h4>Information from Cookies & Other Technologies</h4>
                  <p>
                    Like many online services, we use cookies to collect information. A cookie is a string of
                    information that a website stores on a visitor&apos;s computer, and that the visitor&apos;s browser
                    provides to the website each time the visitor returns. We use cookies and other technologies
                    to help us identify and track visitors, usage, and access preferences for our Services, as well
                    as track and understand effectiveness. We do not combine this information with your personal
                    information in a way that identifies you personally.
                  </p>

                  <h3>How We Use the Information We Collect</h3>
                  <p>We use your personal information to:</p>
                  <ul>
                    <li>Provide you with Services and customer support</li>
                    <li>Market Services to you and send you news and information that we believe interests you</li>
                    <li>Respond to your requests, resolve disputes, and/or troubleshoot problems</li>
                    <li>Improve the Services and personalize your experience</li>
                    <li>Communicate with you about the Services</li>
                    <li>Monitor and analyze trends, usage, and activities in connection with our Services</li>
                    <li>Detect, investigate, and help prevent security incidents and other malicious activity</li>
                    <li>Comply with our legal and financial obligations</li>
                  </ul>

                  <h3>How We Share Information</h3>
                  <p>
                    We share information about you in limited circumstances, and with appropriate safeguards to
                    protect your privacy. These are spelled out below:
                  </p>

                  <h4>Third Party Vendors</h4>
                  <p>
                    We may share information about you with third party vendors, consultants, and advisors who help
                    us provide our Services or who otherwise perform services for us. This includes vendors that help
                    us provide our Services to you (like payment providers, cloud storage services, and customer
                    support services), those that assist us with our marketing efforts, those that help us understand
                    and enhance our Services (like analytics providers), and other third-party tools that help us
                    manage operations. We require vendors to agree to privacy commitments in order to share information with them.
                  </p>

                  <h4>Business Transfers</h4>
                  <p>
                    In connection with any merger, sale of company assets, or acquisition of all or a portion of our
                    business by another company, or in the unlikely event that we go out of business or enter bankruptcy,
                    user information would likely be one of the assets that is transferred or acquired by a third party.
                    If any of these events were to happen, this Privacy Policy would continue to apply to your information.
                  </p>

                  <h4>Legal, Regulatory, & Other Obligations</h4>
                  <p>
                    We may disclose information about you if we believe in good faith that such disclosure is necessary
                    to (a) resolve disputes, investigate problems, or enforce our Terms of Service; (b) comply with
                    relevant laws, warrants, subpoenas, court orders, and other enforceable legal process; or (c)
                    protect the property or rights belonging to Climbing Journal, you, third parties, or the public.
                  </p>

                  <h4>With Your Consent</h4>
                  <p>
                    We may share and disclose information with your consent or at your direction, such as when you
                    choose to share anonymized insights from your journal data.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldIcon className="h-5 w-5" />
                    Terms of Use
                  </CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm max-w-none">
                  <h3>Acceptance of Terms</h3>
                  <p>
                    By accessing and using Climbing Journal, you accept and agree to be bound by the terms and
                    provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                  </p>

                  <h3>Use License</h3>
                  <p>
                    Permission is granted to temporarily use Climbing Journal for personal, non-commercial transitory
                    viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
                  </p>
                  <ul>
                    <li>modify or copy the materials</li>
                    <li>use the materials for any commercial purpose or for any public display</li>
                    <li>attempt to reverse engineer any software contained on Climbing Journal</li>
                    <li>remove any copyright or other proprietary notations from the materials</li>
                  </ul>

                  <h3>Disclaimer</h3>
                  <p>
                    The materials on Climbing Journal are provided on an &apos;as is&apos; basis. Climbing Journal makes no
                    warranties, expressed or implied, and hereby disclaims and negates all other warranties including
                    without limitation, implied warranties or conditions of merchantability, fitness for a particular
                    purpose, or non-infringement of intellectual property or other violation of rights.
                  </p>

                  <h3>Limitations</h3>
                  <p>
                    In no event shall Climbing Journal or its suppliers be liable for any damages (including, without
                    limitation, damages for loss of data or profit, or due to business interruption) arising out of
                    the use or inability to use Climbing Journal, even if Climbing Journal or a Climbing Journal
                    authorized representative has been notified orally or in writing of the possibility of such damage.
                  </p>

                  <h3>Accuracy of Materials</h3>
                  <p>
                    The materials appearing on Climbing Journal could include technical, typographical, or photographic
                    errors. Climbing Journal does not warrant that any of the materials on its website are accurate,
                    complete, or current. Climbing Journal may make changes to the materials contained on its website
                    at any time without notice.
                  </p>

                  <h3>Links</h3>
                  <p>
                    Climbing Journal has not reviewed all of the sites linked to its website and is not responsible
                    for the contents of any such linked site. The inclusion of any link does not imply endorsement by
                    Climbing Journal of the site. Use of any such linked website is at the user&apos;s own risk.
                  </p>

                  <h3>Modifications</h3>
                  <p>
                    Climbing Journal may revise these terms of service for its website at any time without notice.
                    By using this website you are agreeing to be bound by the then current version of these terms of service.
                  </p>

                  <h3>Governing Law</h3>
                  <p>
                    These terms and conditions are governed by and construed in accordance with applicable laws and
                    you irrevocably submit to the exclusive jurisdiction of the courts in that state or location.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
