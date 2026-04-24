import MainWrapper from '@/components/templates/MainWrapper'
import Header from '@/components/ui/Header'
import ProjectLoginForm from './ProjectLoginForm'
import { getTranslations } from '@/lib/i18n'

interface Props {
  params: Promise<{ organization_slug: string }>
}

export default async function ProjectLoginPage({ params }: Props) {
  const { organization_slug } = await params
  const { t } = await getTranslations()

  return (
    <MainWrapper classNames="pt-0 bg-[#FFFCF8]">
      <Header title={t('project.loginTitle')} />

      <div className="flex justify-center px-4 mt-10 sm:mt-16">
        <ProjectLoginForm organizationSlug={organization_slug} />
      </div>
    </MainWrapper>
  )
}
