export const ButtonBorderWrapper = ({children, style}: {children: React.ReactNode, style?: React.CSSProperties}) => {
  return (
    <div className="button-border-wrapper" style={{...style ?? ""}}>
      {children}
    </div>
  )
}